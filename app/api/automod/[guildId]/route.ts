import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess, writeAuditLog } from "@/lib/permissions";
import { db } from "@/lib/db";

// Helper to compute dynamic Trust Score (0 - 100)
export function computeServerTrustScore(config: any, recentLogsCount: number = 0, severeViolationsCount: number = 0): {
  score: number;
  level: "High Risk" | "Moderate" | "Protected" | "Fully Secured";
  protectionCoverage: number;
  riskFactors: string[];
} {
  if (!config || !config.enabled) {
    return {
      score: 15,
      level: "High Risk",
      protectionCoverage: 0,
      riskFactors: ["Master Automod Engine is disabled", "No active real-time message inspection"],
    };
  }

  const modules = [
    { key: "antiSpamEnabled", weight: 14, name: "Anti Spam" },
    { key: "antiEmojiSpamEnabled", weight: 8, name: "Emoji Spam" },
    { key: "antiMassMentionEnabled", weight: 14, name: "Mass Mention" },
    { key: "antiInviteSpamEnabled", weight: 12, name: "Invite Spam" },
    { key: "badWordsEnabled", weight: 12, name: "Bad Words" },
    { key: "capsFilterEnabled", weight: 8, name: "Caps Filter" },
    { key: "duplicateMsgEnabled", weight: 10, name: "Duplicate Messages" },
    { key: "repeatedCharsEnabled", weight: 8, name: "Repeated Characters" },
    { key: "nsfwFilterEnabled", weight: 14, name: "NSFW Filter" },
  ];

  let baseScore = 0;
  let activeModuleCount = 0;
  const riskFactors: string[] = [];

  for (const m of modules) {
    if (config[m.key]) {
      baseScore += m.weight;
      activeModuleCount++;
    } else {
      riskFactors.push(`${m.name} protection is inactive`);
    }
  }

  // Bonus for domain rules / link protection
  if (config.filterLinks || config.blockSuspiciousUrls) {
    baseScore += 5;
  }

  // Penalty for high recent violations / unhandled activity
  const penalty = Math.min(25, (severeViolationsCount * 4) + Math.floor(recentLogsCount * 0.5));
  let finalScore = Math.max(5, Math.min(100, baseScore - penalty));

  const protectionCoverage = Math.round((activeModuleCount / modules.length) * 100);

  let level: "High Risk" | "Moderate" | "Protected" | "Fully Secured" = "High Risk";
  if (finalScore >= 91) level = "Fully Secured";
  else if (finalScore >= 71) level = "Protected";
  else if (finalScore >= 40) level = "Moderate";
  else level = "High Risk";

  return {
    score: finalScore,
    level,
    protectionCoverage,
    riskFactors: riskFactors.slice(0, 4),
  };
}

// GET /api/automod/[guildId]
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    // Fetch config or create default if not exists
    let config = await db.automodConfig.findUnique({
      where: { guildId },
    });

    if (!config) {
      config = await db.automodConfig.create({
        data: {
          guildId,
          enabled: false,
          allowedDomains: JSON.stringify(["discord.com", "youtube.com", "github.com", "twitch.tv"]),
          blockedDomains: JSON.stringify(["grabify.link", "free-nitro.ru", "steamcommunity-trade.ru"]),
          domainRules: JSON.stringify([
            { id: "1", domain: "discord.com", rule: "allow", reason: "Official Discord domain", addedAt: new Date().toISOString() },
            { id: "2", domain: "youtube.com", rule: "allow", reason: "Video sharing platform", addedAt: new Date().toISOString() },
            { id: "3", domain: "grabify.link", rule: "block", reason: "Known IP grabber", addedAt: new Date().toISOString() },
          ]),
          badWordList: JSON.stringify(["nigger", "faggot", "kys", "scam", "free nitro"]),
        },
      });
    }

    // Fetch recent moderation statistics
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [recentLogsCount, severeViolationsCount, totalLogsCount] = await Promise.all([
      db.moderationLog.count({
        where: { guildId, createdAt: { gte: oneDayAgo } },
      }),
      db.moderationLog.count({
        where: {
          guildId,
          createdAt: { gte: oneDayAgo },
          punishment: { in: ["ban", "kick"] },
        },
      }),
      db.moderationLog.count({
        where: { guildId },
      }),
    ]);

    const trust = computeServerTrustScore(config, recentLogsCount, severeViolationsCount);

    return NextResponse.json({
      config,
      trustScore: trust.score,
      securityLevel: trust.level,
      protectionCoverage: trust.protectionCoverage,
      riskFactors: trust.riskFactors,
      stats: {
        recent24hLogs: recentLogsCount,
        totalLogs: totalLogsCount,
        spamBlocked: config.spamBlockedCount,
        invitesBlocked: config.invitesBlockedCount,
        linksBlocked: config.linksBlockedCount,
        badWordsFiltered: config.badWordsFilteredCount,
        capsFiltered: config.capsFilteredCount,
        nsfwFiltered: config.nsfwFilteredCount,
        massMentionsBlocked: config.massMentionsBlockedCount,
        totalViolations: config.totalViolationsCount,
      },
    });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[GET /api/automod/:guildId]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/automod/[guildId]
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const body = await req.json();

    // Sanitize & validate values
    const sanitizedData = {
      enabled: Boolean(body.enabled),
      antiSpamEnabled: Boolean(body.antiSpamEnabled),
      antiSpamPunishment: ["warn", "timeout", "kick", "ban"].includes(body.antiSpamPunishment) ? body.antiSpamPunishment : "timeout",
      spamThreshold: Math.max(1, Math.min(50, Number(body.spamThreshold) || 5)),
      spamWindowSeconds: Math.max(1, Math.min(60, Number(body.spamWindowSeconds) || 5)),
      duplicateThreshold: Math.max(1, Math.min(20, Number(body.duplicateThreshold) || 3)),
      repeatedMsgThreshold: Math.max(1, Math.min(20, Number(body.repeatedMsgThreshold) || 3)),

      antiEmojiSpamEnabled: Boolean(body.antiEmojiSpamEnabled),
      antiEmojiPunishment: ["warn", "timeout", "kick", "ban"].includes(body.antiEmojiPunishment) ? body.antiEmojiPunishment : "warn",
      maxEmojis: Math.max(1, Math.min(100, Number(body.maxEmojis) || 8)),
      emojiWindowSeconds: Math.max(1, Math.min(60, Number(body.emojiWindowSeconds) || 5)),

      antiMassMentionEnabled: Boolean(body.antiMassMentionEnabled),
      antiMassMentionPunishment: ["warn", "timeout", "kick", "ban"].includes(body.antiMassMentionPunishment) ? body.antiMassMentionPunishment : "timeout",
      maxUserMentions: Math.max(1, Math.min(50, Number(body.maxUserMentions) || 5)),
      maxRoleMentions: Math.max(0, Math.min(20, Number(body.maxRoleMentions) || 2)),
      mentionThreshold: Math.max(1, Math.min(50, Number(body.mentionThreshold) || 5)),

      antiInviteSpamEnabled: Boolean(body.antiInviteSpamEnabled),
      antiInvitePunishment: ["warn", "timeout", "kick", "ban"].includes(body.antiInvitePunishment) ? body.antiInvitePunishment : "timeout",
      filterInvites: Boolean(body.filterInvites),

      badWordsEnabled: Boolean(body.badWordsEnabled),
      badWordsPunishment: ["warn", "timeout", "kick", "ban"].includes(body.badWordsPunishment) ? body.badWordsPunishment : "warn",
      badWordList: typeof body.badWordList === "string" ? body.badWordList : JSON.stringify(body.badWordList || []),
      badWordStrictness: ["low", "medium", "high"].includes(body.badWordStrictness) ? body.badWordStrictness : "medium",

      capsFilterEnabled: Boolean(body.capsFilterEnabled),
      capsFilterPunishment: ["warn", "timeout", "kick", "ban"].includes(body.capsFilterPunishment) ? body.capsFilterPunishment : "warn",
      capsPercent: Math.max(10, Math.min(100, Number(body.capsPercent) || 70)),
      minCapsLength: Math.max(3, Math.min(100, Number(body.minCapsLength) || 10)),

      duplicateMsgEnabled: Boolean(body.duplicateMsgEnabled),
      duplicateMsgPunishment: ["warn", "timeout", "kick", "ban"].includes(body.duplicateMsgPunishment) ? body.duplicateMsgPunishment : "warn",
      duplicateLookbackSecs: Math.max(5, Math.min(300, Number(body.duplicateLookbackSecs) || 30)),

      repeatedCharsEnabled: Boolean(body.repeatedCharsEnabled),
      repeatedCharsPunishment: ["warn", "timeout", "kick", "ban"].includes(body.repeatedCharsPunishment) ? body.repeatedCharsPunishment : "warn",
      maxRepeatedChars: Math.max(2, Math.min(50, Number(body.maxRepeatedChars) || 6)),

      nsfwFilterEnabled: Boolean(body.nsfwFilterEnabled),
      nsfwFilterPunishment: ["warn", "timeout", "kick", "ban"].includes(body.nsfwFilterPunishment) ? body.nsfwFilterPunishment : "kick",
      nsfwSensitivity: ["low", "medium", "high"].includes(body.nsfwSensitivity) ? body.nsfwSensitivity : "high",

      filterLinks: Boolean(body.filterLinks),
      blockSuspiciousUrls: Boolean(body.blockSuspiciousUrls),
      allowedDomains: typeof body.allowedDomains === "string" ? body.allowedDomains : JSON.stringify(body.allowedDomains || []),
      blockedDomains: typeof body.blockedDomains === "string" ? body.blockedDomains : JSON.stringify(body.blockedDomains || []),
      domainRules: typeof body.domainRules === "string" ? body.domainRules : JSON.stringify(body.domainRules || []),

      deleteOffendingMsg: Boolean(body.deleteOffendingMsg),
      warnBeforeAction: Boolean(body.warnBeforeAction),
      warnThreshold: Math.max(1, Math.min(10, Number(body.warnThreshold) || 3)),
      timeoutDuration: Math.max(1, Math.min(10080, Number(body.timeoutDuration) || 10)),
      logChannelId: body.logChannelId ? String(body.logChannelId) : null,
      ignoredChannelIds: typeof body.ignoredChannelIds === "string" ? body.ignoredChannelIds : JSON.stringify(body.ignoredChannelIds || []),
      ignoredRoleIds: typeof body.ignoredRoleIds === "string" ? body.ignoredRoleIds : JSON.stringify(body.ignoredRoleIds || []),
    };

    const updatedConfig = await db.automodConfig.upsert({
      where: { guildId },
      update: sanitizedData,
      create: { guildId, ...sanitizedData },
    });

    // Write audit log
    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Admin",
      action: "Updated Automod Master Configuration",
      module: "automod",
      details: {
        masterEnabled: updatedConfig.enabled,
        activeModules: [
          updatedConfig.antiSpamEnabled && "AntiSpam",
          updatedConfig.antiEmojiSpamEnabled && "AntiEmoji",
          updatedConfig.antiMassMentionEnabled && "MassMention",
          updatedConfig.antiInviteSpamEnabled && "InviteSpam",
          updatedConfig.badWordsEnabled && "BadWords",
          updatedConfig.capsFilterEnabled && "Caps",
          updatedConfig.duplicateMsgEnabled && "Duplicate",
          updatedConfig.repeatedCharsEnabled && "RepeatedChars",
          updatedConfig.nsfwFilterEnabled && "NSFW",
        ].filter(Boolean),
      },
    });

    // Notify bot immediately via internal hook
    if (process.env.BOT_API_URL && process.env.BOT_API_SECRET) {
      fetch(`${process.env.BOT_API_URL}/automod/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-bot-secret": process.env.BOT_API_SECRET,
        },
        body: JSON.stringify({ guildId, config: updatedConfig }),
        signal: AbortSignal.timeout(3000),
      }).catch(() => {
        // Fallback gracefully if bot is polling or offline
      });
    }

    const trust = computeServerTrustScore(updatedConfig);

    return NextResponse.json({
      success: true,
      config: updatedConfig,
      trustScore: trust.score,
      securityLevel: trust.level,
      protectionCoverage: trust.protectionCoverage,
      message: "Automod configuration saved & synchronized successfully.",
    });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[POST /api/automod/:guildId]", err);
    return NextResponse.json({ error: "Failed to update configuration" }, { status: 500 });
  }
}
