"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Star, Award, MessageCircle, ShieldCheck, CheckCircle2 } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  vanityString: ".gg/astral",
  rewardRoleId: "",
  logChannelId: "",
  dmRewardMessage: "🎉 Thank you for supporting **{server}** by putting our vanity link in your Discord status! You have received the **{role}** role.",
  dmRemovalMessage: "⚠️ You removed the vanity link from your status. The **{role}** role in **{server}** has been removed.",
  enableDmNotifications: true,
};

export default function VanityrolesPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "vanityroles", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/vanityroles`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Vanity Roles"
      description="Automatically grant exclusive roles and perks when members promote your server vanity URL in their custom status."
      icon={Star}
      iconColor="text-yellow-400"
      loading={config === null}
    >
      <ConfigSection title="Vanity Detection Rules">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Status Vanity Detector"
          description="Continuously scans member Discord custom statuses in background."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Required Vanity String / Code"
            value={c.vanityString}
            onChange={(v) => update({ vanityString: v })}
            placeholder=".gg/yourserver"
            description="Case-insensitive text members must have in their status."
          />
          <TextInput
            label="Reward Role ID"
            value={c.rewardRoleId}
            onChange={(v) => update({ rewardRoleId: v })}
            placeholder="e.g. 123456789012345678"
            description="Role automatically granted while vanity is present."
          />
        </div>
        <TextInput
          label="Vanity Log Channel ID (Optional)"
          value={c.logChannelId}
          onChange={(v) => update({ logChannelId: v })}
          placeholder="e.g. 123456789012345678"
          description="Log when members add or remove vanity to their status."
        />
      </ConfigSection>

      <ConfigSection title="Direct Message Notifications">
        <Toggle
          checked={c.enableDmNotifications}
          onChange={(v) => update({ enableDmNotifications: v })}
          label="Send DM Notifications"
          description="Send thank-you message when role is granted and removal notice when deleted."
        />
        <TextInput
          label="Role Granted DM Message"
          value={c.dmRewardMessage}
          onChange={(v) => update({ dmRewardMessage: v })}
          multiline
          rows={3}
          description="Variables: {user}, {username}, {server}, {role}, {vanity}"
        />
        <TextInput
          label="Role Removed DM Message"
          value={c.dmRemovalMessage}
          onChange={(v) => update({ dmRemovalMessage: v })}
          multiline
          rows={2}
        />
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Vanityroles"
      />
    </ModulePage>
  );
}
