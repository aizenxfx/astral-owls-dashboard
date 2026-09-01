"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Wrench, Clock, Trash2, Calculator, Bell, UserCheck, Sparkles, MessageSquare } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  afkEnabled: true,
  afkAutoNick: true,
  afkMentionAlert: true,
  purgeMaxLimit: 100,
  purgeLogChannelId: "",
  allowUserPurge: false,
  remindersEnabled: true,
  maxRemindersPerUser: 10,
  calculatorEnabled: true,
  avatarCommandEnabled: true,
  bannerCommandEnabled: true,
  serverInfoEnabled: true,
  userInfoEnabled: true,
  autoNickFormat: "{username}",
  autoNickEnabled: false,
  pollCommandEnabled: true,
  pollChannelId: "",
};

export default function UtilityPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "utility", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/utility`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Utility Suite"
      description="Essential server utilities: AFK, Purge, Reminders, Embeds, Math, and User/Server tools."
      icon={Wrench}
      iconColor="text-blue-bright"
      loading={config === null}
    >
      <ConfigSection title="Master Switch">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Utility Commands"
          description="Master switch to enable all utility commands and tools."
        />
      </ConfigSection>

      <ConfigSection title="AFK System">
        <Toggle
          checked={c.afkEnabled}
          onChange={(v) => update({ afkEnabled: v })}
          label="Enable >afk Command"
          description="Allows members to set an AFK status that notifies users who mention them."
        />
        <Toggle
          checked={c.afkAutoNick}
          onChange={(v) => update({ afkAutoNick: v })}
          label="AFK Nickname Prefix"
          description="Prepend [AFK] to user's nickname while they are away."
        />
        <Toggle
          checked={c.afkMentionAlert}
          onChange={(v) => update({ afkMentionAlert: v })}
          label="DM Mention Summary"
          description="Send a direct message summary of mentions received while the user was AFK."
        />
      </ConfigSection>

      <ConfigSection title="Purge & Message Cleaner">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Maximum Purge Limit"
            value={c.purgeMaxLimit}
            onChange={(v) => update({ purgeMaxLimit: v })}
            min={1}
            max={500}
            description="Max messages a moderator can delete in a single >purge command."
          />
          <TextInput
            label="Purge Log Channel ID"
            value={c.purgeLogChannelId}
            onChange={(v) => update({ purgeLogChannelId: v })}
            placeholder="e.g. 123456789012345678"
            description="Channel where purge transcripts and deleted messages are logged."
          />
        </div>
        <Toggle
          checked={c.allowUserPurge}
          onChange={(v) => update({ allowUserPurge: v })}
          label="Allow Self-Purge (>purge user)"
          description="Allow regular members to purge only their own messages up to 10."
        />
      </ConfigSection>

      <ConfigSection title="Reminders & Scheduler">
        <Toggle
          checked={c.remindersEnabled}
          onChange={(v) => update({ remindersEnabled: v })}
          label="Enable >remind / >remindme"
          description="Allow users to schedule custom timed reminders."
        />
        <NumberInput
          label="Max Reminders Per User"
          value={c.maxRemindersPerUser}
          onChange={(v) => update({ maxRemindersPerUser: v })}
          min={1}
          max={50}
          description="Prevents reminder spam per individual user."
        />
      </ConfigSection>

      <ConfigSection title="Server & User Info Tools">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.avatarCommandEnabled}
            onChange={(v) => update({ avatarCommandEnabled: v })}
            label=">avatar Command"
            description="View high-resolution avatar and server banner."
          />
          <Toggle
            checked={c.bannerCommandEnabled}
            onChange={(v) => update({ bannerCommandEnabled: v })}
            label=">banner Command"
            description="Display user profile and guild banners."
          />
          <Toggle
            checked={c.serverInfoEnabled}
            onChange={(v) => update({ serverInfoEnabled: v })}
            label=">serverinfo Command"
            description="Detailed breakdown of server stats, boost level, and roles."
          />
          <Toggle
            checked={c.userInfoEnabled}
            onChange={(v) => update({ userInfoEnabled: v })}
            label=">userinfo Command"
            description="Lookup joined date, badges, permissions, and roles."
          />
          <Toggle
            checked={c.calculatorEnabled}
            onChange={(v) => update({ calculatorEnabled: v })}
            label=">calc / Math Parser"
            description="Evaluate advanced mathematical equations in chat."
          />
          <Toggle
            checked={c.pollCommandEnabled}
            onChange={(v) => update({ pollCommandEnabled: v })}
            label=">poll Command"
            description="Create interactive reaction polls."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Utility Settings"
      />
    </ModulePage>
  );
}
