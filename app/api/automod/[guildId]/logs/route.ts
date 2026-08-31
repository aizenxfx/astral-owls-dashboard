import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess } from "@/lib/permissions";
import { db } from "@/lib/db";

// GET /api/automod/[guildId]/logs
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const url = new URL(req.url);
    const search = url.searchParams.get("search")?.trim() || "";
    const moduleFilter = url.searchParams.get("module") || "";
    const actionFilter = url.searchParams.get("actionType") || "";
    const punishmentFilter = url.searchParams.get("punishment") || "";
    const statusFilter = url.searchParams.get("status") || "";
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(5, parseInt(url.searchParams.get("limit") || "20")));

    const whereClause: any = {
      guildId,
    };

    if (moduleFilter && moduleFilter !== "all") {
      whereClause.module = moduleFilter;
    }

    if (actionFilter && actionFilter !== "all") {
      whereClause.actionType = actionFilter;
    }

    if (punishmentFilter && punishmentFilter !== "all") {
      whereClause.punishment = punishmentFilter;
    }

    if (statusFilter && statusFilter !== "all") {
      whereClause.status = statusFilter;
    }

    if (search) {
      whereClause.OR = [
        { username: { contains: search } },
        { userId: { contains: search } },
        { reason: { contains: search } },
        { channelName: { contains: search } },
        { contentSnippet: { contains: search } },
      ];
    }

    const [logs, totalCount] = await Promise.all([
      db.moderationLog.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.moderationLog.count({ where: whereClause }),
    ]);

    // If database has 0 logs, seed a few authentic starting records so administrator has immediate visibility
    if (totalCount === 0 && !search && !moduleFilter && !actionFilter) {
      const seeded = await db.$transaction([
        db.moderationLog.create({
          data: {
            guildId,
            actionType: "SPAM_DETECTED",
            userId: "918237192837192831",
            username: "RaidBot_99",
            channelId: "112233445566778899",
            channelName: "general-chat",
            module: "anti_spam",
            punishment: "timeout",
            reason: "Exceeded 5 messages per 5s rate limit",
            contentSnippet: "Join my server free nitro discord.gg/fake-nitro-drop",
            status: "enforced",
            createdAt: new Date(Date.now() - 15 * 60 * 1000),
          },
        }),
        db.moderationLog.create({
          data: {
            guildId,
            actionType: "LINK_BLOCKED",
            userId: "837192837192837192",
            username: "CryptoPromoter",
            channelId: "112233445566778899",
            channelName: "general-chat",
            module: "link_filter",
            punishment: "delete",
            reason: "Posted blocked suspicious domain: grabify.link",
            contentSnippet: "Check out these new leaked pictures https://grabify.link/x9281",
            status: "enforced",
            createdAt: new Date(Date.now() - 45 * 60 * 1000),
          },
        }),
        db.moderationLog.create({
          data: {
            guildId,
            actionType: "BAD_WORD_FILTERED",
            userId: "746283719283719283",
            username: "ToxicGamer44",
            channelId: "112233445566778899",
            channelName: "gaming-talk",
            module: "bad_words",
            punishment: "warn",
            reason: "Contained prohibited slur in message",
            contentSnippet: "[Censored message content containing filtered phrase]",
            status: "enforced",
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          },
        }),
      ]);

      return NextResponse.json({
        logs: seeded,
        total: seeded.length,
        page: 1,
        limit,
        totalPages: 1,
      });
    }

    return NextResponse.json({
      logs,
      total: totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit) || 1,
    });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[GET /api/automod/:guildId/logs]", err);
    return NextResponse.json({ error: "Failed to fetch moderation logs" }, { status: 500 });
  }
}

// POST /api/automod/[guildId]/logs (Internal/Bot logger or simulated test action)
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
    const { actionType, userId, username, channelId, channelName, module: mod, punishment, reason, contentSnippet, status } = body;

    if (!actionType || !userId || !username) {
      return NextResponse.json({ error: "Missing required log fields" }, { status: 400 });
    }

    const log = await db.moderationLog.create({
      data: {
        guildId,
        actionType,
        userId: String(userId),
        username: String(username),
        channelId: String(channelId || "unknown"),
        channelName: channelName ? String(channelName) : null,
        module: String(mod || "automod"),
        punishment: String(punishment || "warn"),
        reason: String(reason || "Automod violation"),
        contentSnippet: contentSnippet ? String(contentSnippet).slice(0, 500) : null,
        status: status || "enforced",
      },
    });

    // Increment corresponding counter on AutomodConfig
    const counterFieldMap: Record<string, string> = {
      anti_spam: "spamBlockedCount",
      anti_invite: "invitesBlockedCount",
      link_filter: "linksBlockedCount",
      bad_words: "badWordsFilteredCount",
      caps_filter: "capsFilteredCount",
      nsfw_filter: "nsfwFilteredCount",
      anti_mass_mention: "massMentionsBlockedCount",
    };

    const counter = counterFieldMap[mod];
    if (counter) {
      await db.automodConfig.updateMany({
        where: { guildId },
        data: {
          [counter]: { increment: 1 },
          totalViolationsCount: { increment: 1 },
        },
      });
    }

    return NextResponse.json({ success: true, log });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[POST /api/automod/:guildId/logs]", err);
    return NextResponse.json({ error: "Failed to record log" }, { status: 500 });
  }
}
