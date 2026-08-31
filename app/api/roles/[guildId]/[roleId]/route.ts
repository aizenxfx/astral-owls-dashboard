import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess, writeAuditLog } from "@/lib/permissions";
import { NextResponse as NR } from "next/server";

// PATCH /api/roles/[guildId]/[roleId]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ guildId: string; roleId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId, roleId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const body = await req.json();
    const { name, color, hoist, mentionable } = body;

    const res = await fetch(`https://discord.com/api/v10/guilds/${guildId}/roles/${roleId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, color, hoist, mentionable }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: `Discord API error: ${err}` }, { status: res.status });
    }

    const role = await res.json();

    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Unknown",
      action: `Updated role "${name}"`,
      module: "custom-role",
      details: { roleId, name, color, hoist, mentionable },
    });

    return NextResponse.json(role);
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/roles/[guildId]/[roleId]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ guildId: string; roleId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId, roleId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const res = await fetch(`https://discord.com/api/v10/guilds/${guildId}/roles/${roleId}`, {
      method: "DELETE",
      headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` },
    });

    if (!res.ok && res.status !== 204) {
      return NextResponse.json({ error: "Failed to delete role" }, { status: res.status });
    }

    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Unknown",
      action: `Deleted role ${roleId}`,
      module: "custom-role",
      details: { roleId },
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
