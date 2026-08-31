"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { FileText } from "lucide-react";
import { useModuleConfig, Toggle, TextInput, ConfigSection, SaveBar, ModulePage } from "@/components/ui/ModuleComponents";

const LOG_TYPES = [
  ["moderationEnabled", "moderationChannelId", "Moderation Logs", "Bans, kicks, mutes, warns"],
  ["memberEnabled", "memberChannelId", "Member Logs", "Joins, leaves, nickname changes"],
  ["messageEnabled", "messageChannelId", "Message Logs", "Edited and deleted messages"],
  ["roleEnabled", "roleChannelId", "Role Logs", "Role created, deleted, or assigned"],
  ["channelEnabled", "channelLogChannelId", "Channel Logs", "Channel created, deleted, or updated"],
  ["serverEnabled", "serverChannelId", "Server Logs", "Server settings changes"],
  ["voiceEnabled", "voiceChannelId", "Voice Logs", "Voice join, leave, move events"],
  ["securityEnabled", "securityChannelId", "Security Logs", "Antinuke, AntiBetray events"],
  ["auditEnabled", "auditChannelId", "Audit Logs", "Dashboard configuration changes"],
] as const;

const DEFAULT = {
  enabled: false,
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
  }, [guildId]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Logging"
      description="Configure what events get logged and to which channels."
      icon={FileText}
      iconColor="text-blue-glow"
      loading={config === null}
    >
      <ConfigSection title="Module Status">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Logging"
          description="Master switch for all logging features."
        />
      </ConfigSection>

      <ConfigSection title="Log Channels">
        <p className="text-xs text-silver-muted -mt-2">
          Configure each log type and its destination channel. Leave channel ID empty to skip that log type.
        </p>
        <div className="space-y-6">
          {LOG_TYPES.map(([enabledKey, channelKey, label, desc]) => (
            <div key={enabledKey} className="border border-navy-border rounded-xl p-4 space-y-3">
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
                  placeholder="Enter Discord channel ID…"
                />
              )}
            </div>
          ))}
        </div>
      </ConfigSection>

      <SaveBar saving={saving} saved={saved} error={error} onSave={save} moduleName="Logging" />
    </ModulePage>
  );
}
