import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * GET /api/bot/status
 * Reads the latest heartbeat from the BotStatus table.
 * The bot process writes to this table every ~5 seconds.
 */
export async function GET(_req: NextRequest) {
  try {
    const status = await db.botStatus.findUnique({ where: { id: "singleton" } });
    if (!status) {
      return NextResponse.json({
        online: false,
        latency: 0,
        guildCount: 0,
        userCount: 0,
        uptimeMs: 0,
        memoryMB: 0,
        cpuPercent: 0,
        shardCount: 1,
        shardId: 0,
        apiStatus: "unknown",
        wsConnected: false,
        updatedAt: null,
      });
    }
    return NextResponse.json({
      ...status,
      uptimeMs: status.uptimeMs.toString(),
    });
  } catch (err) {
    console.error("[/api/bot/status]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/bot/status
 * Internal endpoint — called by the bot process to update heartbeat.
 * Protected by a shared secret.
 */
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("x-bot-secret");
  if (authHeader !== process.env.BOT_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const status = await db.botStatus.upsert({
      where: { id: "singleton" },
      update: {
        online: body.online ?? true,
        latency: body.latency ?? 0,
        guildCount: body.guildCount ?? 0,
        userCount: body.userCount ?? 0,
        uptimeMs: BigInt(body.uptimeMs ?? 0),
        memoryMB: body.memoryMB ?? 0,
        cpuPercent: body.cpuPercent ?? 0,
        shardCount: body.shardCount ?? 1,
        shardId: body.shardId ?? 0,
        apiStatus: body.apiStatus ?? "ok",
        wsConnected: body.wsConnected ?? true,
      },
      create: {
        id: "singleton",
        online: body.online ?? true,
        latency: body.latency ?? 0,
        guildCount: body.guildCount ?? 0,
        userCount: body.userCount ?? 0,
        uptimeMs: BigInt(body.uptimeMs ?? 0),
        memoryMB: body.memoryMB ?? 0,
        cpuPercent: body.cpuPercent ?? 0,
        shardCount: body.shardCount ?? 1,
        shardId: body.shardId ?? 0,
        apiStatus: body.apiStatus ?? "ok",
        wsConnected: body.wsConnected ?? true,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/bot/status]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
