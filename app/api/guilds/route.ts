import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/permissions";
import { getBotGuilds, getUserGuilds, guildIconUrl, hasManageGuild } from "@/lib/discord";

export async function GET(_req: NextRequest) {
  try {
    const session = await requireAuth();
    const accessToken = (session as any).accessToken as string;

    const [userGuilds, botGuildList] = await Promise.all([
      getUserGuilds(accessToken),
      getBotGuilds(),
    ]);

    const botGuildIds = new Set(botGuildList.map((g: any) => g.id));

    const manageable = userGuilds
      .filter((g: any) => hasManageGuild(g.permissions))
      .map((g: any) => ({
        id: g.id,
        name: g.name,
        icon: guildIconUrl(g.id, g.icon),
        botInstalled: botGuildIds.has(g.id),
        permissions: g.permissions,
        owner: g.owner,
      }));

    return NextResponse.json(manageable);
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[/api/guilds]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
