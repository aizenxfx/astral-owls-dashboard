"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Rocket, Sparkles, Award, Star, MessageSquare, ShieldCheck } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  boostChannelId: "",
  boostMessage: "🚀 **{user}** just boosted **{server}**! Thank you for supporting us! We are now at **Level {boost_level}** with **{boost_count}** boosts!",
  boostEmbed: true,
  boostEmbedColor: "#f47fff",
  boostEmbedImage: "",
  rewardCustomBoosterRole: true,
  boosterRoleId: "",
  dmBoosterThankYou: true,
  dmThankYouMessage: "🎉 Thank you for boosting **{server}**! You have unlocked exclusive booster perks and your custom booster role.",
  announceLevelMilestones: true,
};

export default function BoostManagerPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "boost", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/boost`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Server Boost Perks & Announcements"
      description="Celebrate server boosts with custom embed cards, auto-assigned booster roles, DM perks delivery, and milestone alerts."
      icon={Rocket}
      iconColor="text-pink-400"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-pink-400">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-pink-400/20 text-pink-400 border border-pink-400/40">NEW</span>
          <span className="text-white text-sm font-semibold">Nitro Boost Auto-Celebration Suite</span>
        </div>
      </div>

      <ConfigSection title="Boost Announcements">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Boost Announcements"
          description="Posts an announcement whenever a member boosts the server."
        />
        <TextInput
          label="Boost Announcement Channel ID"
          value={c.boostChannelId}
          onChange={(v) => update({ boostChannelId: v })}
          placeholder="e.g. 123456789012345678"
        />
        <TextInput
          label="Announcement Message / Embed Description"
          value={c.boostMessage}
          onChange={(v) => update({ boostMessage: v })}
          multiline
          rows={3}
          description="Variables: {user}, {username}, {server}, {boost_level}, {boost_count}"
        />
      </ConfigSection>

      <ConfigSection title="Booster Role & Perks">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Toggle
            checked={c.rewardCustomBoosterRole}
            onChange={(v) => update({ rewardCustomBoosterRole: v })}
            label="Grant Booster Role"
            description="Automatically assign extra perks role upon boosting."
          />
          <TextInput
            label="Custom Booster Role ID"
            value={c.boosterRoleId}
            onChange={(v) => update({ boosterRoleId: v })}
            placeholder="e.g. 123456789012345678"
          />
        </div>
        <Toggle
          checked={c.announceLevelMilestones}
          onChange={(v) => update({ announceLevelMilestones: v })}
          label="Announce Level Milestones"
          description="Celebrate when server reaches Level 1, Level 2, or Level 3 Nitro Boost tiers."
        />
      </ConfigSection>

      <ConfigSection title="Direct Message Thank You">
        <Toggle
          checked={c.dmBoosterThankYou}
          onChange={(v) => update({ dmBoosterThankYou: v })}
          label="Send DM Thank You to Booster"
          description="Send a personalized thank you note directly to the booster."
        />
        <TextInput
          label="DM Message Template"
          value={c.dmThankYouMessage}
          onChange={(v) => update({ dmThankYouMessage: v })}
          multiline
          rows={3}
        />
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Boost Settings"
      />
    </ModulePage>
  );
}
