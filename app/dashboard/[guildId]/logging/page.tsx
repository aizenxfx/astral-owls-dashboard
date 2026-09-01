"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { FileText, Hash, Shield, Layers, Bell, CheckCircle2 } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, Select, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const LOG_TYPES = [
  ["moderationEnabled", "moderationChannelId", "Moderation Logs", "Bans, kicks, timeouts, warns, and disciplinary events"],
  ["memberEnabled", "memberChannelId", "Member Logs", "Joins, leaves, role additions, and nickname updates"],
  ["messageEnabled", "messageChannelId", "Message Logs", "Edited, purged, and deleted chat messages with content diffs"],
  ["roleEnabled", "roleChannelId", "Role Logs", "Role creations, deletions, position and permission changes"],
  ["channelEnabled", "channelLogChannelId", "Channel Logs", "Channel creation, deletion, topic, and name modifications"],
  ["serverEnabled", "serverChannelId", "Server Logs", "Guild settings, icon, banner, and vanity updates"],
  ["voiceEnabled", "voiceChannelId", "Voice Logs", "Voice joins, leaves, channel switches, mutes, and deafens"],
  ["securityEnabled", "securityChannelId", "Security Logs", "Anti-Nuke, Anti-Betray, and panic lockdown triggers"],
  ["auditEnabled", "auditChannelId", "Audit Logs", "Dashboard web configuration changes and API mutations"],
] as const;

const LOG_LEVELS = [
  { value: "minimal", label: "Minimal (Punitive Actions Only)" },
  { value: "standard", label: "Standard (Disciplinary + Member Events)" },
  { value: "detailed", label: "Detailed (Full Event Payload & Diff Inspector)" },
  { value: "verbose", label: "Verbose (Complete Audit Stream & Gateway Events)" },
];

const DEFAULT = {
  enabled: true,
  loggingLevel: "standard",
  globalLogChannelId: "",
  moderationEnabled: true, moderationChannelId: "",
  memberEnabled: true, memberChannelId: "",
  messageEnabled: true, messageChannelId: "",
  roleEnabled: true, roleChannelId: "",
  channelEnabled: true, channelLogChannelId: "",
  serverEnabled: false, serverChannelId: "",
  voiceEnabled: false, voiceChannelId: "",
  securityEnabled: true, securityChannelId: "",
  auditEnabled: true, auditChannelId: "",
};

export default function LoggingPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "logging", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/logging`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Advance Event Logging"
      description="Real-time multi-channel audit trails for moderation, members, messages, voice, roles, and server updates."
      icon={FileText}
      iconColor="text-blue-glow"
      loading={config === null}
    >
      {/* Overview Status Banner */}
      <div className="glass-card p-5 border-l-4 border-cyan-accent bg-gradient-to-r from-navy-card/90 via-navy-deep/80 to-space-dark/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs uppercase text-silver-muted font-bold tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-accent" /> Log Channel Configuration
            </div>
            <div className="text-white font-bold text-base flex items-center gap-2">
              <span>Primary Log Channel:</span>
              <span className="font-mono text-cyan-accent px-2.5 py-0.5 rounded bg-navy-deep border border-navy-border text-sm flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-silver-muted" />
                {c.moderationChannelId || c.globalLogChannelId ? (c.moderationChannelId || c.globalLogChannelId) : "None"}
              </span>
            </div>
            <p className="text-xs text-silver-muted leading-relaxed">
              Mod logs are automatically sent to the configured channel.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-silver-muted">Logging Level:</span>
            <span className="text-xs font-black uppercase text-cyan-accent bg-cyan-accent/10 border border-cyan-accent/30 px-2.5 py-1 rounded">
              {c.loggingLevel}
            </span>
          </div>
        </div>
      </div>

      <ConfigSection title="Logging Level & Master Controls">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Logging Engine"
          description="Master switch to activate all Discord audit and event listeners."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <Select
            label="Logging Level"
            value={c.loggingLevel}
            options={LOG_LEVELS}
            onChange={(v) => update({ loggingLevel: v })}
            description="Controls how much detail is included in generated embed logs."
          />
          <TextInput
            label="Default Log Channel"
            value={c.globalLogChannelId}
            onChange={(v) => update({ globalLogChannelId: v })}
            placeholder="#None (Enter Discord Channel ID…)"
            description="Fallback channel for any log category without a dedicated channel."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Dedicated Event Log Channels">
        <p className="text-xs text-silver-muted -mt-2">
          Assign specific log channels for individual event categories. If left blank, events will route to the default channel or be skipped.
        </p>
        <div className="space-y-4 pt-2">
          {LOG_TYPES.map(([enabledKey, channelKey, label, desc]) => (
            <div key={enabledKey} className="bg-navy-deep/60 border border-navy-border/60 rounded-xl p-4 space-y-3">
              <Toggle
                checked={(c as any)[enabledKey]}
                onChange={(v) => update({ [enabledKey]: v } as any)}
                label={label}
                description={desc}
                disabled={!c.enabled}
              />
              {(c as any)[enabledKey] && (
                <TextInput
                  label="Log Channel ID"
                  value={(c as any)[channelKey]}
                  onChange={(v) => update({ [channelKey]: v } as any)}
                  placeholder="#None (Enter Discord channel ID…)"
                  description="Mod logs are automatically sent to the configured channel."
                />
              )}
            </div>
          ))}
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Logging Settings"
      />
    </ModulePage>
  );
}
