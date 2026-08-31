/**
 * Discord REST API helpers — SERVER SIDE ONLY
 * Bot token is never sent to the browser.
 */

const DISCORD_API = "https://discord.com/api/v10";

function botHeaders() {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) throw new Error("DISCORD_BOT_TOKEN is not set");
  return {
    Authorization: `Bot ${token}`,
    "Content-Type": "application/json",
  };
}

async function discordFetch(path: string, opts?: RequestInit) {
  const res = await fetch(`${DISCORD_API}${path}`, {
    ...opts,
    headers: { ...botHeaders(), ...(opts?.headers ?? {}) },
    next: { revalidate: 30 },
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Discord API ${res.status}: ${err}`);
  }
  return res.json();
}

// ─── Guild ──────────────────────────────────────────────────────────────────
export async function getBotGuild(guildId: string) {
  return discordFetch(`/guilds/${guildId}?with_counts=true`);
}

export async function getBotGuilds(): Promise<{ id: string; name: string; icon: string | null }[]> {
  return discordFetch("/users/@me/guilds");
}

export async function getGuildChannels(guildId: string) {
  return discordFetch(`/guilds/${guildId}/channels`);
}

export async function getGuildRoles(guildId: string) {
  return discordFetch(`/guilds/${guildId}/roles`);
}

// ─── User (OAuth2) ───────────────────────────────────────────────────────────
export async function getUserGuilds(accessToken: string) {
  const res = await fetch(`${DISCORD_API}/users/@me/guilds`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error("Failed to fetch user guilds");
  return res.json();
}

export async function getUser(accessToken: string) {
  const res = await fetch(`${DISCORD_API}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error("Failed to fetch user");
  return res.json();
}

// ─── Channels ────────────────────────────────────────────────────────────────
export async function sendEmbed(channelId: string, embed: object) {
  return discordFetch(`/channels/${channelId}/messages`, {
    method: "POST",
    body: JSON.stringify({ embeds: [embed] }),
    next: { revalidate: 0 },
  });
}

// ─── Utilities ───────────────────────────────────────────────────────────────
export function guildIconUrl(guildId: string, icon: string | null): string | null {
  if (!icon) return null;
  const ext = icon.startsWith("a_") ? "gif" : "webp";
  return `https://cdn.discordapp.com/icons/${guildId}/${icon}.${ext}?size=128`;
}

export function userAvatarUrl(userId: string, avatar: string | null): string {
  if (!avatar) {
    const index = Number(BigInt(userId) >> BigInt(22)) % 6;
    return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
  }
  const ext = avatar.startsWith("a_") ? "gif" : "webp";
  return `https://cdn.discordapp.com/avatars/${userId}/${avatar}.${ext}?size=128`;
}

export const MANAGE_GUILD = BigInt(0x20);
export const ADMINISTRATOR = BigInt(0x8);

export function hasManageGuild(permissions: string | bigint): boolean {
  const perms = typeof permissions === "string" ? BigInt(permissions) : permissions;
  return (perms & ADMINISTRATOR) !== BigInt(0) || (perms & MANAGE_GUILD) !== BigInt(0);
}

// ─── Bot Invite URL ──────────────────────────────────────────────────────────
export function getBotInviteUrl(guildId?: string): string {
  const clientId = process.env.DISCORD_CLIENT_ID!;
  const permissions = process.env.DISCORD_BOT_PERMISSIONS ?? "8";
  const base = `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=${permissions}&scope=bot%20applications.commands`;
  return guildId ? `${base}&guild_id=${guildId}` : base;
}
