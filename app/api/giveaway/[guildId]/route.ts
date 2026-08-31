import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess, writeAuditLog } from "@/lib/permissions";
import { db } from "@/lib/db";

// GET — list giveaways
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
    const ended = url.searchParams.get("ended") === "true";

    const giveaways = await db.giveaway.findMany({
      where: { guildId, ended },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(giveaways);
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST — create giveaway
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
    const { channelId, prize, winnersCount, requiredRoleId, durationMs } = body;

    if (!channelId || !prize || !durationMs) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const endsAt = new Date(Date.now() + parseInt(durationMs));
    const giveaway = await db.giveaway.create({
      data: {
        guildId,
        channelId,
        prize,
        winnersCount: winnersCount ?? 1,
        requiredRoleId: requiredRoleId || null,
        hostedBy: session.user!.id!,
        endsAt,
      },
    });

    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Unknown",
      action: `Created giveaway: "${prize}"`,
      module: "giveaway",
      details: { giveawayId: giveaway.id },
    });

    return NextResponse.json(giveaway);
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PATCH — end/reroll giveaway
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const body = await req.json();
    const { giveawayId, action } = body; // action: "end" | "reroll"

    const giveaway = await db.giveaway.findFirst({ where: { id: giveawayId, guildId } });
    if (!giveaway) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (action === "end") {
      const updated = await db.giveaway.update({
        where: { id: giveawayId },
        data: { ended: true },
      });
      await writeAuditLog({
        guildId,
        userId: session.user!.id!,
        username: session.user!.name ?? "Unknown",
        action: `Ended giveaway: "${giveaway.prize}"`,
        module: "giveaway",
      });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
