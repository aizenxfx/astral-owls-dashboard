"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Radio, Lock, Eye, Users, Mic, Settings, Sliders, ShieldCheck } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  masterHubVoiceChannelId: "",
  categoryTargetId: "",
  channelNameTemplate: "🔊 {user}'s Room",
  defaultUserLimit: 0,
  defaultBitrateKbps: 64,
  allowUserRename: true,
  allowUserLock: true,
  allowUserHide: true,
  allowUserKick: true,
  allowClaimOwnership: true,
  deleteWhenEmpty: true,
  emptyGracePeriodSec: 5,
};

export default function J2CPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "j2c", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/j2c`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Join to Create (J2C) Temporary Channels"
      description="Dynamic on-demand voice channels created automatically when members join a master hub. Includes user VC control panels."
      icon={Radio}
      iconColor="text-purple-neon"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-purple-neon">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-purple-neon/20 text-purple-neon border border-purple-neon/40">NEW</span>
          <span className="text-white text-sm font-semibold">Dynamic Voice Room Generator Active</span>
        </div>
      </div>

      <ConfigSection title="Master Switch & Hub Configuration">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Join-to-Create Hub"
          description="Monitors the designated voice channel and instantly creates a private voice channel for the joining member."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Master Hub Voice Channel ID"
            value={c.masterHubVoiceChannelId}
            onChange={(v) => update({ masterHubVoiceChannelId: v })}
            placeholder="e.g. 123456789012345678"
            description="The '➕ Create Room' voice channel members click to join."
          />
          <TextInput
            label="Target Category ID"
            value={c.categoryTargetId}
            onChange={(v) => update({ categoryTargetId: v })}
            placeholder="e.g. 123456789012345678"
            description="The Discord Category where temporary channels will appear."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Channel Defaults & Templates">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TextInput
            label="Channel Name Template"
            value={c.channelNameTemplate}
            onChange={(v) => update({ channelNameTemplate: v })}
            placeholder="🔊 {user}'s Room"
            description="Variables: {user}, {username}, {count}"
          />
          <NumberInput
            label="Default User Limit (0 = Unlimited)"
            value={c.defaultUserLimit}
            onChange={(v) => update({ defaultUserLimit: v })}
            min={0}
            max={99}
          />
          <NumberInput
            label="Default Audio Bitrate (kbps)"
            value={c.defaultBitrateKbps}
            onChange={(v) => update({ defaultBitrateKbps: v })}
            min={8}
            max={384}
          />
        </div>
      </ConfigSection>

      <ConfigSection title="User Channel Permissions & Controls">
        <p className="text-xs text-silver-muted mb-3">
          Members receive button/command controls in their temporary room to manage privacy:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.allowUserRename}
            onChange={(v) => update({ allowUserRename: v })}
            label="Allow Owner to Rename Channel"
          />
          <Toggle
            checked={c.allowUserLock}
            onChange={(v) => update({ allowUserLock: v })}
            label="Allow Owner to Lock Channel (🔒)"
          />
          <Toggle
            checked={c.allowUserHide}
            onChange={(v) => update({ allowUserHide: v })}
            label="Allow Owner to Hide Channel (👁️)"
          />
          <Toggle
            checked={c.allowUserKick}
            onChange={(v) => update({ allowUserKick: v })}
            label="Allow Owner to Disconnect/Kick Users"
          />
          <Toggle
            checked={c.allowClaimOwnership}
            onChange={(v) => update({ allowClaimOwnership: v })}
            label="Allow Transfer/Claim Ownership on Leave"
          />
          <Toggle
            checked={c.deleteWhenEmpty}
            onChange={(v) => update({ deleteWhenEmpty: v })}
            label="Auto-Delete Channel When Empty"
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="J2C Settings"
      />
    </ModulePage>
  );
}
