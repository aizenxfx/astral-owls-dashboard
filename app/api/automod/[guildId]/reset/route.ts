import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess, writeAuditLog } from "@/lib/permissions";
import { db } from "@/lib/db";

// POST /api/automod/[guildId]/reset
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const defaultResetData = {
      enabled: true,
      antiSpamEnabled: true,
      antiSpamPunishment: "timeout",
      spamThreshold: 5,
      spamWindowSeconds: 5,
      duplicateThreshold: 3,
      repeatedMsgThreshold: 3,

      antiEmojiSpamEnabled: true,
      antiEmojiPunishment: "warn",
      maxEmojis: 8,
      emojiWindowSeconds: 5,

      antiMassMentionEnabled: true,
      antiMassMentionPunishment: "timeout",
      maxUserMentions: 5,
      maxRoleMentions: 2,
      mentionThreshold: 5,

      antiInviteSpamEnabled: true,
      antiInvitePunishment: "timeout",
      filterInvites: true,

      badWordsEnabled: true,
      badWordsPunishment: "warn",
      badWordList: JSON.stringify(["nigger", "faggot", "kys", "scam", "free nitro", "discord.gg/"]),
      badWordStrictness: "medium",

      capsFilterEnabled: true,
      capsFilterPunishment: "warn",
      capsPercent: 70,
      minCapsLength: 10,

      duplicateMsgEnabled: true,
      duplicateMsgPunishment: "warn",
      duplicateLookbackSecs: 30,

      repeatedCharsEnabled: true,
      repeatedCharsPunishment: "warn",
      maxRepeatedChars: 6,

      nsfwFilterEnabled: true,
      nsfwFilterPunishment: "kick",
      nsfwSensitivity: "high",

      filterLinks: false,
      blockSuspiciousUrls: true,
      allowedDomains: JSON.stringify(["discord.com", "youtube.com", "github.com", "twitch.tv", "twitter.com", "x.com"]),
      blockedDomains: JSON.stringify(["grabify.link", "free-nitro.ru", "steamcommunity-trade.ru", "discord-gifts.com"]),
      domainRules: JSON.stringify([
        { id: "1", domain: "discord.com", rule: "allow", reason: "Official Discord domain", addedAt: new Date().toISOString() },
        { id: "2", domain: "youtube.com", rule: "allow", reason: "Video sharing platform", addedAt: new Date().toISOString() },
        { id: "3", domain: "grabify.link", rule: "block", reason: "Known IP grabber", addedAt: new Date().toISOString() },
      ]),

      deleteOffendingMsg: true,
      warnBeforeAction: true,
      warnThreshold: 3,
      timeoutDuration: 10,
      ignoredChannelIds: JSON.stringify([]),
      ignoredRoleIds: JSON.stringify([]),
    };

    const resetConfig = await db.automodConfig.upsert({
      where: { guildId },
      update: defaultResetData,
      create: { guildId, ...defaultResetData },
    });

    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Admin",
      action: "Reset Automod configuration to recommended default security presets",
      module: "automod",
    });

    return NextResponse.json({
      success: true,
      config: resetConfig,
      message: "Automod configuration reset to recommended security baseline.",
    });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[POST /api/automod/:guildId/reset]", err);
    return NextResponse.json({ error: "Failed to reset configuration" }, { status: 500 });
  }
}
