import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess } from "@/lib/permissions";
import { db } from "@/lib/db";

// GET /api/automod/[guildId]/export
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const config = await db.automodConfig.findUnique({
      where: { guildId },
    });

    if (!config) {
      return NextResponse.json({ error: "Configuration not found" }, { status: 404 });
    }

    const exportData = {
      bot: "Asᴛʀᴀʟ Oᴡʟs",
      version: "2.4.0",
      guildId: config.guildId,
      exportedAt: new Date().toISOString(),
      masterEngine: {
        enabled: config.enabled,
      },
      protectionModules: {
        antiSpam: {
          enabled: config.antiSpamEnabled,
          punishment: config.antiSpamPunishment,
          spamThreshold: config.spamThreshold,
          spamWindowSeconds: config.spamWindowSeconds,
          duplicateThreshold: config.duplicateThreshold,
          repeatedMsgThreshold: config.repeatedMsgThreshold,
        },
        antiEmojiSpam: {
          enabled: config.antiEmojiSpamEnabled,
          punishment: config.antiEmojiPunishment,
          maxEmojis: config.maxEmojis,
          emojiWindowSeconds: config.emojiWindowSeconds,
        },
        antiMassMention: {
          enabled: config.antiMassMentionEnabled,
          punishment: config.antiMassMentionPunishment,
          maxUserMentions: config.maxUserMentions,
          maxRoleMentions: config.maxRoleMentions,
          mentionThreshold: config.mentionThreshold,
        },
        antiInviteSpam: {
          enabled: config.antiInviteSpamEnabled,
          punishment: config.antiInvitePunishment,
          filterInvites: config.filterInvites,
        },
        badWordsFilter: {
          enabled: config.badWordsEnabled,
          punishment: config.badWordsPunishment,
          strictness: config.badWordStrictness,
          words: JSON.parse(config.badWordList || "[]"),
        },
        capsFilter: {
          enabled: config.capsFilterEnabled,
          punishment: config.capsFilterPunishment,
          capsPercent: config.capsPercent,
          minCapsLength: config.minCapsLength,
        },
        duplicateMessage: {
          enabled: config.duplicateMsgEnabled,
          punishment: config.duplicateMsgPunishment,
          lookbackSeconds: config.duplicateLookbackSecs,
        },
        repeatedCharacters: {
          enabled: config.repeatedCharsEnabled,
          punishment: config.repeatedCharsPunishment,
          maxRepeatedChars: config.maxRepeatedChars,
        },
        nsfwFilter: {
          enabled: config.nsfwFilterEnabled,
          punishment: config.nsfwFilterPunishment,
          sensitivity: config.nsfwSensitivity,
        },
      },
      linkManagement: {
        filterLinks: config.filterLinks,
        blockSuspiciousUrls: config.blockSuspiciousUrls,
        allowedDomains: JSON.parse(config.allowedDomains || "[]"),
        blockedDomains: JSON.parse(config.blockedDomains || "[]"),
        domainRules: JSON.parse(config.domainRules || "[]"),
      },
      moderationExecution: {
        deleteOffendingMessage: config.deleteOffendingMsg,
        warnBeforeAction: config.warnBeforeAction,
        warnThreshold: config.warnThreshold,
        defaultTimeoutDurationMinutes: config.timeoutDuration,
        logChannelId: config.logChannelId,
        ignoredChannels: JSON.parse(config.ignoredChannelIds || "[]"),
        ignoredRoles: JSON.parse(config.ignoredRoleIds || "[]"),
      },
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="astral-owls-automod-${guildId}.json"`,
      },
    });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[GET /api/automod/:guildId/export]", err);
    return NextResponse.json({ error: "Failed to export configuration" }, { status: 500 });
  }
}
