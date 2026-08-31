"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Eye } from "lucide-react";
import { useModuleConfig, Toggle, ConfigSection, SaveBar, ModulePage } from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: false,
  extraOwnerIds: "[]",
  whitelistedIds: "[]",
  lockdownOnBetray: true,
  detectSuspiciousAdmin: true,
  detectDangerousPerms: true,
  permChangeProtection: true,
  adminAbuseDetection: true,
};

export default function AntiBetrayPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "antibetray", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/antibetray`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="AntiBetray"
      description="Detect and neutralize insider threats and admin abuse in real-time."
      icon={Eye}
      iconColor="text-purple-neon"
      loading={config === null}
    >
      <ConfigSection title="Module Status">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable AntiBetray"
          description="Protects against trusted members or admins abusing their position."
        />
      </ConfigSection>

      <ConfigSection title="Detection Settings">
        <div className="space-y-4">
          {[
            ["detectSuspiciousAdmin", "Suspicious Administrator Detection", "Alert when new admins are added unexpectedly."],
            ["detectDangerousPerms", "Dangerous Permission Detection", "Monitor when dangerous permissions (Administrator, Manage Server) are granted."],
            ["permChangeProtection", "Permission-Change Protection", "Prevent unauthorized permission escalation."],
            ["adminAbuseDetection", "Administrator Abuse Detection", "Detect admin accounts performing mass destructive actions."],
            ["lockdownOnBetray", "Lockdown on Betray", "Automatically lock down the server when a betray is detected."],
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

      <ConfigSection title="Trust Configuration">
        <div className="space-y-1">
          <label className="block text-sm font-semibold text-white">Extra Owners (User IDs)</label>
          <p className="text-xs text-silver-muted mb-2">
            These users are trusted as server owners and will not be flagged. Enter one Discord user ID per line.
          </p>
          <textarea
            value={(JSON.parse(c.extraOwnerIds) as string[]).join("\n")}
            onChange={(e) =>
              update({ extraOwnerIds: JSON.stringify(e.target.value.split("\n").filter(Boolean)) })
            }
            placeholder="123456789012345678&#10;987654321098765432"
            rows={3}
            className="cosmic-input resize-y font-mono text-xs"
            disabled={!c.enabled}
          />
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-semibold text-white">Whitelist (User/Role IDs)</label>
          <p className="text-xs text-silver-muted mb-2">
            These users or roles are excluded from AntiBetray checks.
          </p>
          <textarea
            value={(JSON.parse(c.whitelistedIds) as string[]).join("\n")}
            onChange={(e) =>
              update({ whitelistedIds: JSON.stringify(e.target.value.split("\n").filter(Boolean)) })
            }
            placeholder="123456789012345678"
            rows={3}
            className="cosmic-input resize-y font-mono text-xs"
            disabled={!c.enabled}
          />
        </div>
      </ConfigSection>

      <SaveBar saving={saving} saved={saved} error={error} onSave={save} moduleName="AntiBetray" />
    </ModulePage>
  );
}
