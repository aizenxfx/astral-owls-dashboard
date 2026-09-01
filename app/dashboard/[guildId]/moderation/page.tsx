"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Gavel, Shield, UserCheck, AlertTriangle, MessageSquare,
  Lock, Bell, FileText, CheckCircle2, Sliders, Hash
} from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, Select,
  ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  loggingLevel: "standard", // minimal | standard | detailed | verbose
  logChannelId: "",
  autoDmUser: true,
  dmTemplate: "⚠️ You have received a disciplinary action in **{server}**.\n**Action:** {action}\n**Reason:** {reason}\n**Moderator:** {moderator}",
  requireReason: true,
  maxTimeoutHours: 24,
  warnThresholdAction: "timeout", // timeout | kick | ban
  warnLimit: 3,
  hierarchyProtection: true,
  modLogEmbedColor: "#f59e0b",
  deleteMessagesOnBanDays: 1,
};

const LOG_LEVELS = [
  { value: "minimal", label: "Minimal (Bans & Kicks Only)" },
  { value: "standard", label: "Standard (Bans, Kicks, Timeouts, Warns)" },
  { value: "detailed", label: "Detailed (Actions + Message Snippets + Context)" },
  { value: "verbose", label: "Verbose (Full Audit Trail & Permission Changes)" },
];

const WARN_ACTIONS = [
  { value: "timeout", label: "Timeout (10 Minutes)" },
  { value: "kick", label: "Kick Member" },
  { value: "ban", label: "Ban Member" },
];

export default function ModerationPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "moderation", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/moderation`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Moderation Engine"
      description="Disciplinary actions, staff hierarchy protection, automated warning thresholds, and mod audit logging."
      icon={Gavel}
      iconColor="text-orange-warn"
      loading={config === null}
    >
      {/* Overview Channel Status Card */}
      <div className="glass-card p-5 border-l-4 border-orange-warn bg-gradient-to-r from-navy-card/90 via-navy-deep/80 to-space-dark/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs uppercase text-silver-muted font-bold tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-orange-warn" /> Moderation Log Status
            </div>
            <div className="text-white font-bold text-base flex items-center gap-2">
              <span>Log Channel:</span>
              <span className="font-mono text-cyan-accent px-2 py-0.5 rounded bg-navy-deep border border-navy-border text-sm flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-silver-muted" />
                {c.logChannelId ? c.logChannelId : "None"}
              </span>
            </div>
            <p className="text-xs text-silver-muted leading-relaxed">
              Mod logs are automatically sent to the configured channel.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-silver-muted">Logging Level:</span>
            <span className="text-xs font-black uppercase text-orange-warn bg-orange-warn/10 border border-orange-warn/30 px-2.5 py-1 rounded">
              {c.loggingLevel}
            </span>
          </div>
        </div>
      </div>

      <ConfigSection title="Logging & Audit Channel">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Select
              label="Logging Level"
              value={c.loggingLevel}
              options={LOG_LEVELS}
              onChange={(v) => update({ loggingLevel: v })}
              description="Controls the detail and granularity of generated moderation logs."
            />
          </div>

          <div>
            <TextInput
              label="Log Channel"
              value={c.logChannelId}
              onChange={(v) => update({ logChannelId: v })}
              placeholder="#None (Enter Discord Channel ID…)"
              description="Mod logs are automatically sent to the configured channel."
            />
          </div>
        </div>
      </ConfigSection>

      <ConfigSection title="Moderation Rules & Staff Protection">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.enabled}
            onChange={(v) => update({ enabled: v })}
            label="Enable Moderation Engine"
            description="Master toggle for all moderation commands (>ban, >kick, >mute, >warn)."
          />
          <Toggle
            checked={c.hierarchyProtection}
            onChange={(v) => update({ hierarchyProtection: v })}
            label="Staff Hierarchy Protection"
            description="Prevents lower-ranked moderators from taking punitive actions against higher roles."
          />
          <Toggle
            checked={c.requireReason}
            onChange={(v) => update({ requireReason: v })}
            label="Require Reason for Actions"
            description="Moderators must provide an explicit justification for disciplinary actions."
          />
          <Toggle
            checked={c.autoDmUser}
            onChange={(v) => update({ autoDmUser: v })}
            label="Auto-DM Disciplinary Notice"
            description="Sends a direct message to punished users detailing action and reason."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Direct Message Notice Template">
        <TextInput
          label="Direct Message Notice Format"
          value={c.dmTemplate}
          onChange={(v) => update({ dmTemplate: v })}
          multiline
          rows={3}
          description="Variables: {user}, {server}, {action}, {reason}, {moderator}"
        />
      </ConfigSection>

      <ConfigSection title="Automated Warning Escalation">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <NumberInput
            label="Warning Limit"
            value={c.warnLimit}
            onChange={(v) => update({ warnLimit: v })}
            min={1}
            max={10}
            description="Number of active warnings before automated action."
          />
          <Select
            label="Action on Limit Exceeded"
            value={c.warnThresholdAction}
            options={WARN_ACTIONS}
            onChange={(v) => update({ warnThresholdAction: v })}
          />
          <NumberInput
            label="Ban Delete Message History (Days)"
            value={c.deleteMessagesOnBanDays}
            onChange={(v) => update({ deleteMessagesOnBanDays: v })}
            min={0}
            max={7}
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Moderation Settings"
      />
    </ModulePage>
  );
}
