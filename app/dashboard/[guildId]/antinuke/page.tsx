"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Shield } from "lucide-react";
import {
  useModuleConfig, Toggle, Select, NumberInput,
  ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const PUNISHMENT_OPTIONS = [
  { value: "ban", label: "Ban" },
  { value: "kick", label: "Kick" },
  { value: "strip", label: "Strip Roles" },
  { value: "timeout", label: "Timeout" },
];

const DEFAULT = {
  enabled: false,
  antiChannelDelete: true, antiChannelCreate: true,
  antiRoleDelete: true, antiRoleCreate: true,
  antiWebhook: true, antiBan: true, antiKick: true,
  antiBotAdd: true, autoRecovery: true,
  punishment: "ban",
  logChannelId: "",
  channelThreshold: 3, roleThreshold: 3,
  banThreshold: 3, kickThreshold: 3, webhookThreshold: 3,
  whitelistedUserIds: "[]", whitelistedRoleIds: "[]",
};

export default function AntinukePage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "antinuke", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/antinuke`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Antinuke"
      description="Protect your server from mass destruction events in real-time."
      icon={Shield}
      loading={config === null}
    >
      {/* Master toggle */}
      <ConfigSection title="Module Status">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Antinuke"
          description="Master switch for all nuke protection features."
        />
        {!c.enabled && (
          <div className="flex items-center gap-2 bg-orange-warn/10 border border-orange-warn/25 rounded-xl p-3">
            <span className="text-xs text-orange-warn">⚠ Antinuke is disabled — your server is unprotected from nuke attacks.</span>
          </div>
        )}
      </ConfigSection>

      {/* Protection types */}
      <ConfigSection title="Protection Events">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ["antiChannelDelete", "Anti-Channel Deletion", "Block mass channel deletions"],
            ["antiChannelCreate", "Anti-Channel Creation", "Block mass channel spam"],
            ["antiRoleDelete", "Anti-Role Deletion", "Block mass role deletions"],
            ["antiRoleCreate", "Anti-Role Creation", "Block mass role spam"],
            ["antiWebhook", "Anti-Webhook Changes", "Block unauthorized webhook modifications"],
            ["antiBan", "Anti-Ban", "Block mass member bans"],
            ["antiKick", "Anti-Kick", "Block mass member kicks"],
            ["antiBotAdd", "Anti-Bot Additions", "Block unauthorized bot additions"],
          ].map(([key, label, desc]) => (
            <Toggle
              key={key}
              checked={(c as any)[key]}
              onChange={(v) => update({ [key]: v } as any)}
              label={label}
              description={desc}
              disabled={!c.enabled}
            />
          ))}
        </div>
      </ConfigSection>

      {/* Thresholds */}
      <ConfigSection title="Action Thresholds">
        <p className="text-xs text-silver-muted -mt-2">
          Actions taken within 10 seconds that exceed these limits will trigger protection.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            ["channelThreshold", "Channel Actions", 1, 20],
            ["roleThreshold", "Role Actions", 1, 20],
            ["banThreshold", "Bans", 1, 20],
            ["kickThreshold", "Kicks", 1, 20],
            ["webhookThreshold", "Webhook Changes", 1, 20],
          ].map(([key, label, min, max]) => (
            <NumberInput
              key={key as string}
              label={label as string}
              value={(c as any)[key as string]}
              onChange={(v) => update({ [key as string]: v } as any)}
              min={min as number} max={max as number}
            />
          ))}
        </div>
      </ConfigSection>

      {/* Punishment & Recovery */}
      <ConfigSection title="Response & Recovery">
        <Select
          label="Punishment"
          value={c.punishment}
          options={PUNISHMENT_OPTIONS}
          onChange={(v) => update({ punishment: v })}
          description="Action taken against users who trigger nuke protection."
        />
        <Toggle
          checked={c.autoRecovery}
          onChange={(v) => update({ autoRecovery: v })}
          label="Auto Recovery"
          description="Automatically restore deleted channels and roles after a nuke attempt."
          disabled={!c.enabled}
        />
      </ConfigSection>

      <SaveBar saving={saving} saved={saved} error={error} onSave={save} moduleName="Antinuke" />
    </ModulePage>
  );
}
