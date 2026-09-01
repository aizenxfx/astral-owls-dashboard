"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Music2, Radio, Volume2, Sliders, Shield, Disc3, Mic2, Play, SkipForward, Pause, Square } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, Select, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  stay247: false,
  stayVoiceChannelId: "",
  defaultVolume: 80,
  maxVolume: 150,
  defaultSource: "ytsearch",
  djRoleRequired: false,
  djRoleId: "",
  announceSongs: true,
  announceChannelId: "",
  voteSkipPercent: 50,
  enableBassboost: false,
  enableNightcore: false,
  enable8D: false,
  enableVaporwave: false,
  autoDisconnectEmptyMin: 5,
};

const SOURCES = [
  { value: "ytsearch", label: "YouTube Music" },
  { value: "spsearch", label: "Spotify (via Lavalink)" },
  { value: "scsearch", label: "SoundCloud" },
  { value: "amsearch", label: "Apple Music" },
];

export default function MusicPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "music", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/music`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Music System"
      description="High-fidelity music playback, 24/7 Voice channel mode, DJ permissions, and DSP audio filters."
      icon={Music2}
      iconColor="text-cyan-accent"
      loading={config === null}
    >
      {/* Player Quick Controls banner */}
      <div className="glass-card p-5 border border-cyan-accent/20 bg-gradient-to-r from-blue-cosmic/20 via-navy-deep/80 to-purple-deep/20 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-accent/10 border border-cyan-accent/30 flex items-center justify-center text-cyan-accent">
            <Disc3 className="w-6 h-6 animate-spin" style={{ animationDuration: "8s" }} />
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-cyan-accent font-bold">Lavalink Node • Connected</div>
            <div className="text-white font-bold text-sm">Astral Owls High-Res Audio Engine</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 rounded-lg bg-navy-card border border-navy-border hover:border-cyan-accent/40 text-xs text-white flex items-center gap-1.5 transition-all">
            <Play className="w-3.5 h-3.5 text-cyan-accent" /> Play
          </button>
          <button className="px-3 py-1.5 rounded-lg bg-navy-card border border-navy-border hover:border-cyan-accent/40 text-xs text-white flex items-center gap-1.5 transition-all">
            <Pause className="w-3.5 h-3.5 text-orange-warn" /> Pause
          </button>
          <button className="px-3 py-1.5 rounded-lg bg-navy-card border border-navy-border hover:border-cyan-accent/40 text-xs text-white flex items-center gap-1.5 transition-all">
            <SkipForward className="w-3.5 h-3.5 text-blue-bright" /> Skip
          </button>
          <button className="px-3 py-1.5 rounded-lg bg-navy-card border border-navy-border hover:border-red-500/40 text-xs text-white flex items-center gap-1.5 transition-all">
            <Square className="w-3.5 h-3.5 text-red-danger" /> Stop
          </button>
        </div>
      </div>

      <ConfigSection title="Master Switch & 24/7 Voice Channel">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Music Player"
          description="Enable >play, >queue, >skip, >volume, and voice music streaming."
        />
        <Toggle
          checked={c.stay247}
          onChange={(v) => update({ stay247: v })}
          label="24/7 Voice Mode"
          description="Keep the bot inside the voice channel permanently without leaving when idle."
        />
        <TextInput
          label="24/7 Voice Channel ID"
          value={c.stayVoiceChannelId}
          onChange={(v) => update({ stayVoiceChannelId: v })}
          placeholder="e.g. 123456789012345678"
          description="The designated voice channel where the bot stays connected 24/7."
        />
      </ConfigSection>

      <ConfigSection title="Audio & Playback Settings">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Default Volume (0-100%)"
            value={c.defaultVolume}
            onChange={(v) => update({ defaultVolume: v })}
            min={1}
            max={100}
          />
          <NumberInput
            label="Maximum Allowed Volume (%)"
            value={c.maxVolume}
            onChange={(v) => update({ maxVolume: v })}
            min={50}
            max={200}
          />
        </div>
        <Select
          label="Default Search Engine"
          value={c.defaultSource}
          options={SOURCES}
          onChange={(v) => update({ defaultSource: v })}
          description="Default platform used when users search with keywords instead of direct URLs."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Vote Skip Percentage (%)"
            value={c.voteSkipPercent}
            onChange={(v) => update({ voteSkipPercent: v })}
            min={10}
            max={100}
            description="Percentage of VC listeners required to vote skip a track."
          />
          <NumberInput
            label="Auto Disconnect When Empty (Minutes)"
            value={c.autoDisconnectEmptyMin}
            onChange={(v) => update({ autoDisconnectEmptyMin: v })}
            min={0}
            max={60}
            description="0 = disabled (if 24/7 mode is not active)."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="DJ Permissions & Announcements">
        <Toggle
          checked={c.djRoleRequired}
          onChange={(v) => update({ djRoleRequired: v })}
          label="Require DJ Role for Moderation Controls"
          description="Members without the DJ role can only queue songs and vote-skip."
        />
        <TextInput
          label="DJ Role ID"
          value={c.djRoleId}
          onChange={(v) => update({ djRoleId: v })}
          placeholder="e.g. 123456789012345678"
        />
        <Toggle
          checked={c.announceSongs}
          onChange={(v) => update({ announceSongs: v })}
          label="Announce Now Playing Tracks"
          description="Post an embed whenever a new track begins playing."
        />
        <TextInput
          label="Announce Channel ID (Optional)"
          value={c.announceChannelId}
          onChange={(v) => update({ announceChannelId: v })}
          placeholder="Leave blank to send in the command channel"
        />
      </ConfigSection>

      <ConfigSection title="DSP Audio Filters (Equalizer)">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.enableBassboost}
            onChange={(v) => update({ enableBassboost: v })}
            label="Bassboost Preset"
            description="Heavy low-end boost for enhanced bass response."
          />
          <Toggle
            checked={c.enableNightcore}
            onChange={(v) => update({ enableNightcore: v })}
            label="Nightcore Filter"
            description="Speed up playback pitch and tempo."
          />
          <Toggle
            checked={c.enable8D}
            onChange={(v) => update({ enable8D: v })}
            label="8D Surround Audio"
            description="Dynamic rotating stereo audio effect."
          />
          <Toggle
            checked={c.enableVaporwave}
            onChange={(v) => update({ enableVaporwave: v })}
            label="Vaporwave / Slowed"
            description="Atmospheric pitch and tempo reduction."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Music Settings"
      />
    </ModulePage>
  );
}
