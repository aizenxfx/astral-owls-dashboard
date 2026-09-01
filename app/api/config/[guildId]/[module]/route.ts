import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireGuildAccess, writeAuditLog } from "@/lib/permissions";
import { db } from "@/lib/db";
import fs from "fs";
import path from "path";

const CONFIGS_DIR = path.join(process.cwd(), "data", "configs");

function ensureConfigDir() {
  if (!fs.existsSync(CONFIGS_DIR)) {
    fs.mkdirSync(CONFIGS_DIR, { recursive: true });
  }
}

function getFileConfig(guildId: string, module: string) {
  ensureConfigDir();
  const filePath = path.join(CONFIGS_DIR, `${guildId}_${module}.json`);
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } catch {
      return null;
    }
  }
  return null;
}

function setFileConfig(guildId: string, module: string, data: any) {
  ensureConfigDir();
  const filePath = path.join(CONFIGS_DIR, `${guildId}_${module}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  return data;
}

// GET /api/config/[guildId]/[module]
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ guildId: string; module: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId, module } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const config = await getModuleConfig(guildId, module);
    return NextResponse.json(config ?? null);
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/config/[guildId]/[module]
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ guildId: string; module: string }> }
) {
  try {
    const session = await requireAuth();
    const { guildId, module } = await params;
    const accessToken = (session as any).accessToken as string;
    await requireGuildAccess(guildId, accessToken);

    const body = await req.json();
    const config = await updateModuleConfig(guildId, module, body);

    // Write audit log
    await writeAuditLog({
      guildId,
      userId: session.user!.id!,
      username: session.user!.name ?? "Unknown",
      action: `Updated ${module} configuration`,
      module,
      details: body,
    });

    // Notify bot (fire-and-forget)
    notifyBot(guildId, module, body).catch(() => {});

    return NextResponse.json(config);
  } catch (err: any) {
    if (err instanceof NextResponse) return err;
    console.error("[POST /api/config]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

async function getModuleConfig(guildId: string, module: string) {
  switch (module) {
    case "antinuke":
      return db.antinukeConfig.findUnique({ where: { guildId } });
    case "antibetray":
      return db.antiBetrayConfig.findUnique({ where: { guildId } });
    case "automod":
      return db.automodConfig.findUnique({ where: { guildId } });
    case "welcomer":
      return db.welcomerConfig.findUnique({ where: { guildId } });
    case "logging":
      return db.loggingConfig.findUnique({ where: { guildId } });
    case "autorole":
      return db.autoroleConfig.findMany({ where: { guildId } });
    case "autoreact":
      return db.autoreactConfig.findMany({ where: { guildId } });
    case "autoresponder":
      return db.autoresponderConfig.findMany({ where: { guildId } });
    default:
      return getFileConfig(guildId, module);
  }
}

async function updateModuleConfig(guildId: string, module: string, data: any) {
  switch (module) {
    case "antinuke":
      return db.antinukeConfig.upsert({
        where: { guildId },
        update: sanitize(data, ["guildId", "id", "updatedAt"]),
        create: { guildId, ...sanitize(data, ["guildId", "id", "updatedAt"]) },
      });
    case "antibetray":
      return db.antiBetrayConfig.upsert({
        where: { guildId },
        update: sanitize(data, ["guildId", "id", "updatedAt"]),
        create: { guildId, ...sanitize(data, ["guildId", "id", "updatedAt"]) },
      });
    case "automod":
      return db.automodConfig.upsert({
        where: { guildId },
        update: sanitize(data, ["guildId", "id", "updatedAt"]),
        create: { guildId, ...sanitize(data, ["guildId", "id", "updatedAt"]) },
      });
    case "welcomer":
      return db.welcomerConfig.upsert({
        where: { guildId },
        update: sanitize(data, ["guildId", "id", "updatedAt"]),
        create: { guildId, ...sanitize(data, ["guildId", "id", "updatedAt"]) },
      });
    case "logging":
      return db.loggingConfig.upsert({
        where: { guildId },
        update: sanitize(data, ["guildId", "id", "updatedAt"]),
        create: { guildId, ...sanitize(data, ["guildId", "id", "updatedAt"]) },
      });
    default:
      return setFileConfig(guildId, module, data);
  }
}

function sanitize(obj: any, removeKeys: string[]): any {
  const out: any = {};
  for (const [k, v] of Object.entries(obj)) {
    if (!removeKeys.includes(k)) out[k] = v;
  }
  return out;
}

async function notifyBot(guildId: string, module: string, data: any) {
  const botUrl = process.env.BOT_API_URL;
  const secret = process.env.BOT_API_SECRET;
  if (!botUrl || !secret) return;
  await fetch(`${botUrl}/config-update`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-bot-secret": secret },
    body: JSON.stringify({ guildId, module, data }),
    signal: AbortSignal.timeout(3000),
  });
}

