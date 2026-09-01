"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Ban, ShieldCheck, EyeOff, Check, X, Layers, UserCheck } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  ignoredCommandChannels: "",
  ignoredXpChannels: "",
  ignoredLoggingChannels: "",
  ignoredAutomodChannels: "",
  ignoredCommandRoles: "",
  ignoredXpRoles: "",
  adminBypass: true,
  modBypass: true,
  botChannelNotice: true,
};

export default function IgnoreChannelsPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "ignore-channels", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/ignore-channels`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Ignore Channels & Blacklists"
      description="Selectively mute bot commands, XP gain, automod scans, or event logging in specific channels or categories."
      icon={Ban}
      iconColor="text-red-danger"
      loading={config === null}
    >
      <ConfigSection title="Master Channel Blacklist">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Channel/Role Blacklisting System"
          description="Enforces blacklists across bot command dispatchers and listeners."
        />
        <TextInput
          label="Ignored Command Channels / Categories (IDs comma-separated)"
          value={c.ignoredCommandChannels}
          onChange={(v) => update({ ignoredCommandChannels: v })}
          placeholder="e.g. 123456789012345678, 987654321098765432"
          description="Members cannot invoke any bot commands in these channels or entire categories."
        />
        <TextInput
          label="Ignored Leveling XP Channels (IDs comma-separated)"
          value={c.ignoredXpChannels}
          onChange={(v) => update({ ignoredXpChannels: v })}
          placeholder="e.g. 123456789012345678, 987654321098765432"
          description="Messages typed in these channels will not grant XP toward leveling."
        />
      </ConfigSection>

      <ConfigSection title="Logging & Automod Ignore Rules">
        <TextInput
          label="Ignored Logging Channels"
          value={c.ignoredLoggingChannels}
          onChange={(v) => update({ ignoredLoggingChannels: v })}
          placeholder="e.g. 123456789012345678"
          description="Message edits and deletions in these channels will not be recorded to audit logs."
        />
        <TextInput
          label="Ignored Automod Scan Channels"
          value={c.ignoredAutomodChannels}
          onChange={(v) => update({ ignoredAutomodChannels: v })}
          placeholder="e.g. 123456789012345678"
          description="Automod spam, link, and word filters will be bypassed in these channels."
        />
      </ConfigSection>

      <ConfigSection title="Role Blacklists & Staff Bypasses">
        <TextInput
          label="Ignored Command Roles (IDs comma-separated)"
          value={c.ignoredCommandRoles}
          onChange={(v) => update({ ignoredCommandRoles: v })}
          placeholder="e.g. 123456789012345678"
          description="Users holding these roles are blocked from using bot commands."
        />
        <TextInput
          label="Ignored XP Roles"
          value={c.ignoredXpRoles}
          onChange={(v) => update({ ignoredXpRoles: v })}
          placeholder="e.g. 123456789012345678"
          description="Users with these roles do not earn chat XP."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
          <Toggle
            checked={c.adminBypass}
            onChange={(v) => update({ adminBypass: v })}
            label="Administrators Always Bypass"
            description="Users with Administrator permission ignore all blacklists."
          />
          <Toggle
            checked={c.modBypass}
            onChange={(v) => update({ modBypass: v })}
            label="Moderators Bypass Command Ignores"
            description="Users with Manage Messages permission can run commands anywhere."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Ignore Settings"
      />
    </ModulePage>
  );
}
