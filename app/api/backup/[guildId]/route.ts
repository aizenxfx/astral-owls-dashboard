import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess, writeAuditLog } from "@/lib/permissions";
import { db } from "@/lib/db";
import { getBotGuild, getGuildChannels, getGuildRoles } from "@/lib/discord";

// GET /api/backup/[guildId] — list backups
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const backups = await db.backup.findMany({
      where: { guildId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        createdBy: true,
        sizeBytes: true,
        createdAt: true,
        restoredAt: true,
      },
    });
    return NextResponse.json(backups);
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/backup/[guildId] — create backup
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
    const name = (body.name as string) || `Backup ${new Date().toLocaleString()}`;

    // Fetch full server data for backup
    const [guild, channels, roles] = await Promise.all([
      getBotGuild(guildId),
      getGuildChannels(guildId),
      getGuildRoles(guildId),
    ]);

    const data = {
      version: 1,
      capturedAt: new Date().toISOString(),
      guild: {
        name: guild.name,
        description: guild.description,
        verificationLevel: guild.verification_level,
        defaultMessageNotifications: guild.default_message_notifications,
        explicitContentFilter: guild.explicit_content_filter,
        afkTimeout: guild.afk_timeout,
        systemChannelFlags: guild.system_channel_flags,
        preferredLocale: guild.preferred_locale,
        features: guild.features,
        premiumTier: guild.premium_tier,
        nsfwLevel: guild.nsfw_level,
      },
      roles: (roles as any[])
        .filter((r) => r.name !== "@everyone")
        .map((r) => ({
          name: r.name,
          color: r.color,
          hoist: r.hoist,
          mentionable: r.mentionable,
          permissions: r.permissions,
          position: r.position,
          managed: r.managed,
        })),
      channels: (channels as any[]).map((c) => ({
        name: c.name,
        type: c.type,
        position: c.position,
        topic: c.topic,
        nsfw: c.nsfw,
        rateLimitPerUser: c.rate_limit_per_user,
        parentId: c.parent_id,
        permissionOverwrites: c.permission_overwrites,
        bitrate: c.bitrate,
        userLimit: c.user_limit,
      })),
    };

    const json = JSON.stringify(data);
    const backup = await db.backup.create({
      data: {
        guildId,
        name,
        createdBy: session.user!.id!,
        sizeBytes: Buffer.byteLength(json, "utf8"),
        data: json,
      },
    });

    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Unknown",
      action: `Created backup "${name}"`,
      module: "backup",
      details: { backupId: backup.id, name },
    });

    return NextResponse.json({
      id: backup.id,
      name: backup.name,
      createdAt: backup.createdAt,
      sizeBytes: backup.sizeBytes,
    });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[POST /api/backup]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/backup/[guildId]?id=
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const url = new URL(req.url);
    const backupId = url.searchParams.get("id");
    if (!backupId) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const backup = await db.backup.findFirst({ where: { id: backupId, guildId } });
    if (!backup) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await db.backup.delete({ where: { id: backupId } });
    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Unknown",
      action: `Deleted backup "${backup.name}"`,
      module: "backup",
      details: { backupId },
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
