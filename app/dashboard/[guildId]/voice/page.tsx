"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Volume2, Mic, MicOff, Radio, Users, Clock, Shield, Sliders } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  voiceActivityTracking: true,
  voiceActivityXpPerMin: 15,
  afkAutoMoveMinutes: 15,
  afkChannelId: "",
  massMuteRoleAllowed: "",
  massDeafenRoleAllowed: "",
  voiceLogsChannelId: "",
  logVoiceJoins: true,
  logVoiceMoves: true,
  logVoiceMutes: true,
  maxBitrateOverride: false,
};

export default function VoiceMasterPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "voice", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/voice`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Voice Master & Activity Tracker"
      description="Voice channel management, voice activity leaderboards, AFK mover, mass voice actions, and voice event logging."
      icon={Volume2}
      iconColor="text-orange-warn"
      loading={config === null}
    >
      <ConfigSection title="Voice Activity & XP Tracker">
        <Toggle
          checked={c.voiceActivityTracking}
          onChange={(v) => update({ voiceActivityTracking: v })}
          label="Track Member Voice Time"
          description="Monitors voice activity duration and displays server VC leaderboards."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Voice XP Reward (Per Minute Unmuted)"
            value={c.voiceActivityXpPerMin}
            onChange={(v) => update({ voiceActivityXpPerMin: v })}
            min={0}
            max={100}
            description="XP awarded towards server level while talking in voice channels."
          />
          <NumberInput
            label="Inactivity AFK Auto-Move (Minutes)"
            value={c.afkAutoMoveMinutes}
            onChange={(v) => update({ afkAutoMoveMinutes: v })}
            min={0}
            max={120}
            description="Move deafened/muted users to AFK channel after X minutes (0 = disabled)."
          />
        </div>
        <TextInput
          label="AFK Voice Channel ID"
          value={c.afkChannelId}
          onChange={(v) => update({ afkChannelId: v })}
          placeholder="e.g. 123456789012345678"
        />
      </ConfigSection>

      <ConfigSection title="Moderation & Mass Voice Controls">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Mass Voice Mute Allowed Role ID"
            value={c.massMuteRoleAllowed}
            onChange={(v) => update({ massMuteRoleAllowed: v })}
            placeholder="e.g. 123456789012345678"
            description="Roles permitted to execute >vmute all."
          />
          <TextInput
            label="Mass Voice Deafen Allowed Role ID"
            value={c.massDeafenRoleAllowed}
            onChange={(v) => update({ massDeafenRoleAllowed: v })}
            placeholder="e.g. 123456789012345678"
            description="Roles permitted to execute >vdeafen all."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Voice Audit & Event Logs">
        <TextInput
          label="Voice Event Log Channel ID"
          value={c.voiceLogsChannelId}
          onChange={(v) => update({ voiceLogsChannelId: v })}
          placeholder="e.g. 123456789012345678"
          description="Channel where joins, leaves, moves, and server mutes are logged."
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <Toggle
            checked={c.logVoiceJoins}
            onChange={(v) => update({ logVoiceJoins: v })}
            label="Log VC Joins & Leaves"
          />
          <Toggle
            checked={c.logVoiceMoves}
            onChange={(v) => update({ logVoiceMoves: v })}
            label="Log VC Switches / Moves"
          />
          <Toggle
            checked={c.logVoiceMutes}
            onChange={(v) => update({ logVoiceMutes: v })}
            label="Log Server Mutes & Deafens"
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Voice Settings"
      />
    </ModulePage>
  );
}
