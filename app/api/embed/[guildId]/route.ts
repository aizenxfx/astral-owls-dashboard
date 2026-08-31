import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess, writeAuditLog } from "@/lib/permissions";
import { sendEmbed } from "@/lib/discord";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const { channelId, embed } = await req.json();
    if (!channelId || !embed) {
      return NextResponse.json({ error: "Missing channelId or embed" }, { status: 400 });
    }

    const result = await sendEmbed(channelId, embed);

    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Unknown",
      action: `Sent embed to channel ${channelId}`,
      module: "embed",
      details: { channelId, messageId: result.id },
    });

    return NextResponse.json({ ok: true, messageId: result.id });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: err.message ?? "Failed to send embed" }, { status: 500 });
  }
}
