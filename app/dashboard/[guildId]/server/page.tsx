"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Server, Activity, Users, Shield, Hash, Sparkles, Sliders, Globe } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  prefix: ">",
  statsChannelsEnabled: false,
  totalMembersChannelId: "",
  totalMembersFormat: "👥 All Members: {count}",
  onlineMembersChannelId: "",
  onlineMembersFormat: "🟢 Online: {count}",
  botsCountChannelId: "",
  botsCountFormat: "🤖 Bots: {count}",
  boostCountChannelId: "",
  boostCountFormat: "🚀 Boosts: {count}",
  statsUpdateIntervalMin: 10,
  serverBannerBackup: true,
  serverIconBackup: true,
  autoPurgeDeadInvites: false,
};

export default function ServerSettingsPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "server", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/server`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Server Configuration & Live Stat Counters"
      description="Manage server prefix, create dynamic voice channel stat counters (Members, Online, Boosts), and backup server assets."
      icon={Server}
      iconColor="text-blue-glow"
      loading={config === null}
    >
      <ConfigSection title="Server Prefix & Identity">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Bot Command Prefix"
            value={c.prefix}
            onChange={(v) => update({ prefix: v })}
            placeholder=">"
            description="Default prefix is > (e.g. >antinuke, >help, >stats)."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Live Server Stat Channels (Voice Counters)">
        <Toggle
          checked={c.statsChannelsEnabled}
          onChange={(v) => update({ statsChannelsEnabled: v })}
          label="Enable Live Stat Voice Channels"
          description="Automatically updates locked voice channel names with real-time server member counts."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <TextInput
              label="Total Members Voice Channel ID"
              value={c.totalMembersChannelId}
              onChange={(v) => update({ totalMembersChannelId: v })}
              placeholder="e.g. 123456789012345678"
            />
            <TextInput
              label="Format Template"
              value={c.totalMembersFormat}
              onChange={(v) => update({ totalMembersFormat: v })}
              placeholder="👥 All Members: {count}"
            />
          </div>

          <div>
            <TextInput
              label="Online Members Voice Channel ID"
              value={c.onlineMembersChannelId}
              onChange={(v) => update({ onlineMembersChannelId: v })}
              placeholder="e.g. 123456789012345678"
            />
            <TextInput
              label="Format Template"
              value={c.onlineMembersFormat}
              onChange={(v) => update({ onlineMembersFormat: v })}
              placeholder="🟢 Online: {count}"
            />
          </div>

          <div>
            <TextInput
              label="Bot Count Voice Channel ID"
              value={c.botsCountChannelId}
              onChange={(v) => update({ botsCountChannelId: v })}
              placeholder="e.g. 123456789012345678"
            />
            <TextInput
              label="Format Template"
              value={c.botsCountFormat}
              onChange={(v) => update({ botsCountFormat: v })}
              placeholder="🤖 Bots: {count}"
            />
          </div>

          <div>
            <TextInput
              label="Boosts Count Voice Channel ID"
              value={c.boostCountChannelId}
              onChange={(v) => update({ boostCountChannelId: v })}
              placeholder="e.g. 123456789012345678"
            />
            <TextInput
              label="Format Template"
              value={c.boostCountFormat}
              onChange={(v) => update({ boostCountFormat: v })}
              placeholder="🚀 Boosts: {count}"
            />
          </div>
        </div>
      </ConfigSection>

      <ConfigSection title="Asset Protection & Maintenance">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.serverIconBackup}
            onChange={(v) => update({ serverIconBackup: v })}
            label="Automatic Server Icon Backup"
            description="Preserves previous server icons in vault if griefed."
          />
          <Toggle
            checked={c.serverBannerBackup}
            onChange={(v) => update({ serverBannerBackup: v })}
            label="Automatic Server Banner Backup"
            description="Saves high-res server banner snapshots."
          />
          <Toggle
            checked={c.autoPurgeDeadInvites}
            onChange={(v) => update({ autoPurgeDeadInvites: v })}
            label="Auto-Purge Expired Invites"
            description="Clean up dead or 0-use server invite codes weekly."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Server Settings"
      />
    </ModulePage>
  );
}
