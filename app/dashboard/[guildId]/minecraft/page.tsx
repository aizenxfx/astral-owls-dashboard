"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Boxes, Server, Users, Globe, Wifi, Shield, RefreshCw } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, Select, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  serverType: "java", // java | bedrock
  serverIp: "play.hypixel.net",
  serverPort: 25565,
  liveEmbedChannelId: "",
  liveEmbedMessageId: "",
  autoUpdateIntervalMin: 5,
  showPlayerList: true,
  showMotd: true,
  enableSkinCommand: true,
  enableServerQuery: true,
};

const SERVER_TYPES = [
  { value: "java", label: "Java Edition (Standard PC)" },
  { value: "bedrock", label: "Bedrock Edition (Mobile, Console, Win10)" },
];

export default function MinecraftPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "minecraft", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/minecraft`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Minecraft Server Status & Tools"
      description="Monitor live Minecraft server status (Java & Bedrock), player count, MOTD embeds, and player skin lookups (>skin, >mcstatus)."
      icon={Boxes}
      iconColor="text-emerald-400"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-emerald-400">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-400/20 text-emerald-400 border border-emerald-400/40">NEW</span>
          <span className="text-white text-sm font-semibold">Minecraft Live Query Ping Engine Active</span>
        </div>
      </div>

      <ConfigSection title="Server Connection Settings">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Minecraft Integration"
          description="Enables Minecraft server monitoring and status commands."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Server Edition"
            value={c.serverType}
            options={SERVER_TYPES}
            onChange={(v) => update({ serverType: v })}
          />
          <TextInput
            label="Server Host / IP"
            value={c.serverIp}
            onChange={(v) => update({ serverIp: v })}
            placeholder="play.myserver.net"
          />
          <NumberInput
            label="Port (Default: 25565 / 19132)"
            value={c.serverPort}
            onChange={(v) => update({ serverPort: v })}
            min={1}
            max={65535}
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Auto-Updating Live Status Embed">
        <TextInput
          label="Live Status Channel ID"
          value={c.liveEmbedChannelId}
          onChange={(v) => update({ liveEmbedChannelId: v })}
          placeholder="e.g. 123456789012345678"
          description="Channel where an auto-updating live player counter embed will be maintained."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <NumberInput
            label="Auto-Refresh Interval (Minutes)"
            value={c.autoUpdateIntervalMin}
            onChange={(v) => update({ autoUpdateIntervalMin: v })}
            min={1}
            max={60}
          />
          <div className="space-y-3 pt-2">
            <Toggle
              checked={c.showPlayerList}
              onChange={(v) => update({ showPlayerList: v })}
              label="Display Online Player List"
            />
            <Toggle
              checked={c.showMotd}
              onChange={(v) => update({ showMotd: v })}
              label="Display Server MOTD / Banner"
            />
          </div>
        </div>
      </ConfigSection>

      <ConfigSection title="Commands & Features">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.enableSkinCommand}
            onChange={(v) => update({ enableSkinCommand: v })}
            label=">skin Command (3D Player Render)"
            description="Fetches Minecraft skin renders, avatars, and capes."
          />
          <Toggle
            checked={c.enableServerQuery}
            onChange={(v) => update({ enableServerQuery: v })}
            label=">mcstatus Command"
            description="Allows members to check server ping and online state anytime."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Minecraft Settings"
      />
    </ModulePage>
  );
}
