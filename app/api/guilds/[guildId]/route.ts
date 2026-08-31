import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess, upsertGuild } from "@/lib/permissions";
import { getBotGuild, getGuildChannels, getGuildRoles, guildIconUrl } from "@/lib/discord";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ guildId: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId } = await params;
    const accessToken = (session as any).accessToken as string;

    await requireGuildAccess(guildId, accessToken);

    const [guild, channels, roles] = await Promise.all([
      getBotGuild(guildId),
      getGuildChannels(guildId),
      getGuildRoles(guildId),
    ]);

    // Upsert to our DB so config rows can reference the guild
    await upsertGuild(
      guildId,
      guild.name,
      guildIconUrl(guildId, guild.icon),
      guild.owner_id
    );

    return NextResponse.json({
      id: guild.id,
      name: guild.name,
      icon: guildIconUrl(guildId, guild.icon),
      ownerId: guild.owner_id,
      memberCount: guild.approximate_member_count ?? 0,
      presenceCount: guild.approximate_presence_count ?? 0,
      channelCount: (channels as any[]).length,
      roleCount: (roles as any[]).length,
      verificationLevel: guild.verification_level,
      afkChannelId: guild.afk_channel_id,
      afkTimeout: guild.afk_timeout,
      systemChannelId: guild.system_channel_id,
      boostLevel: guild.premium_tier,
      boostCount: guild.premium_subscription_count ?? 0,
      features: guild.features ?? [],
      createdAt: new Date(
        Number(BigInt(guildId) >> BigInt(22)) + 1420070400000
      ).toISOString(),
      channels: (channels as any[]).map((c) => ({
        id: c.id,
        name: c.name,
        type: c.type,
        parentId: c.parent_id,
        position: c.position,
      })),
      roles: (roles as any[]).map((r) => ({
        id: r.id,
        name: r.name,
        color: r.color,
        hoist: r.hoist,
        mentionable: r.mentionable,
        permissions: r.permissions,
        position: r.position,
        managed: r.managed,
      })),
    });
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[/api/guilds/:id]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
