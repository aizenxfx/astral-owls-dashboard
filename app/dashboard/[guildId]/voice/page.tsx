"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Volume2, Mic, MicOff, Radio, Users, Clock, Shield,
  Sliders, ShieldAlert, Sparkles, CheckCircle2, UserX, RotateCcw
} from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  antiVcDeleteKickAndRecreate: true,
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
      title="Voice Master & Security Engine"
      description="Voice channel protection, anti-nuke deletion auto-recovery, AFK mover, and voice activity leaderboards."
      icon={Volume2}
      iconColor="text-orange-warn"
      loading={config === null}
    >
      {/* 🛡️ Voice Channel Protection Status Banner */}
      <div className="glass-card p-5 border-l-4 border-red-danger bg-gradient-to-r from-navy-card/90 via-navy-deep/80 to-space-dark/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-danger/20 text-red-danger border border-red-danger/40 uppercase tracking-wider">
                Active Shield
              </span>
              <span className="text-white font-bold text-sm">Anti-VC Deletion: Auto-Kick & Recreate</span>
            </div>
            <p className="text-xs text-silver-muted leading-relaxed">
              If an unauthorized user deletes any Voice Channel, the bot will <strong>automatically kick that person</strong> from the server and <strong>recreate the VC</strong> with exact same settings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-lg flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" /> Shield Active
            </span>
          </div>
        </div>
      </div>

      <ConfigSection title="Voice Channel Anti-Nuke Shield">
        <Toggle
          checked={c.antiVcDeleteKickAndRecreate}
          onChange={(v) => update({ antiVcDeleteKickAndRecreate: v })}
          label="Auto-Kick & Recreate on VC Deletion"
          description="Instantly kicks anyone who deletes a voice channel and recreates the voice channel with exact category, bitrate, and permissions."
        />
      </ConfigSection>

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
