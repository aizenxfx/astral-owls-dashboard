import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getBotGuilds, getUserGuilds, hasManageGuild } from "@/lib/discord";
import { NextResponse } from "next/server";

/**
 * Returns the current session or throws a 401 response.
 */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    throw NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}

/**
 * Verifies the user has MANAGE_GUILD permission in the given Discord guild.
 * Also verifies the bot is in the guild.
 * Returns the guild data if valid.
 */
export async function requireGuildAccess(guildId: string, accessToken: string) {
  const [userGuilds, botGuilds] = await Promise.all([
    getUserGuilds(accessToken),
    getBotGuilds(),
  ]);

  const userGuild = userGuilds.find((g: any) => g.id === guildId);
  if (!userGuild) {
    throw NextResponse.json({ error: "Guild not found or no access" }, { status: 403 });
  }

  if (!hasManageGuild(userGuild.permissions)) {
    throw NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  const botInGuild = botGuilds.some((g: any) => g.id === guildId);
  return { userGuild, botInGuild };
}

/**
 * Records an action to the audit log.
 */
export async function writeAuditLog({
  guildId,
  userId,
  username,
  action,
  module: mod,
  details = {},
  result = "success",
}: {
  guildId: string;
  userId: string;
  username: string;
  action: string;
  module: string;
  details?: object;
  result?: string;
}) {
  await db.auditLog.create({
    data: {
      guildId,
      userId,
      username,
      action,
      module: mod,
      details: JSON.stringify(details),
      result,
    },
  });
}

/**
 * Ensures the Guild row exists in DB (upsert).
 */
export async function upsertGuild(guildId: string, name: string, iconUrl: string | null, ownerId: string) {
  return db.guild.upsert({
    where: { id: guildId },
    update: { name, iconUrl, ownerId },
    create: { id: guildId, name, iconUrl, ownerId },
  });
}
