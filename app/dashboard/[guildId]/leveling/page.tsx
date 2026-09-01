"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Award, Zap, Star, Shield, Trophy, Sparkles, MessageSquare } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  minXpPerMessage: 15,
  maxXpPerMessage: 25,
  xpCooldownSec: 60,
  voiceXpPerMin: 10,
  levelUpChannelType: "current", // current | specific | dm | disabled
  levelUpChannelId: "",
  levelUpMessage: "🎉 GG {user}! You just leveled up to **Level {level}**!",
  cardTheme: "cosmic",
  doubleXpWeekend: false,
  roleRewards: "5:123456789, 10:987654321, 25:555555555",
  stackRoleRewards: true,
};

export default function LevelingPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "leveling", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/leveling`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Leveling & XP System"
      description="Gamify your server with Chat & Voice XP, custom rank cards (>rank), level-up announcements, and milestone role rewards."
      icon={Award}
      iconColor="text-yellow-400"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-yellow-400">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-yellow-400/20 text-yellow-400 border border-yellow-400/40">NEW</span>
          <span className="text-white text-sm font-semibold">Astral XP & Rank Cards Engine Active</span>
        </div>
      </div>

      <ConfigSection title="Master Switch & XP Earning Rates">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Leveling System"
          description="Members earn XP from sending messages and speaking in voice channels."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <NumberInput
            label="Min XP Per Message"
            value={c.minXpPerMessage}
            onChange={(v) => update({ minXpPerMessage: v })}
            min={1}
            max={100}
          />
          <NumberInput
            label="Max XP Per Message"
            value={c.maxXpPerMessage}
            onChange={(v) => update({ maxXpPerMessage: v })}
            min={1}
            max={200}
          />
          <NumberInput
            label="Chat XP Cooldown (Seconds)"
            value={c.xpCooldownSec}
            onChange={(v) => update({ xpCooldownSec: v })}
            min={5}
            max={300}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <NumberInput
            label="Voice XP (Per Minute in VC)"
            value={c.voiceXpPerMin}
            onChange={(v) => update({ voiceXpPerMin: v })}
            min={0}
            max={100}
          />
          <Toggle
            checked={c.doubleXpWeekend}
            onChange={(v) => update({ doubleXpWeekend: v })}
            label="2x XP Multiplier Active"
            description="Boosts all XP earnings by 200% for events or weekends."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Level-Up Announcements">
        <TextInput
          label="Level Up Message Template"
          value={c.levelUpMessage}
          onChange={(v) => update({ levelUpMessage: v })}
          placeholder="🎉 GG {user}! You just leveled up to **Level {level}**!"
          description="Variables: {user}, {username}, {level}, {server}"
        />
        <TextInput
          label="Specific Announcement Channel ID (Optional)"
          value={c.levelUpChannelId}
          onChange={(v) => update({ levelUpChannelId: v })}
          placeholder="Leave blank to send in current channel where user leveled up"
        />
      </ConfigSection>

      <ConfigSection title="Role Rewards by Level">
        <TextInput
          label="Level Role Mapping (Format: Level:RoleId, Level:RoleId)"
          value={c.roleRewards}
          onChange={(v) => update({ roleRewards: v })}
          placeholder="5:123456789012345678, 10:987654321098765432"
          description="Example: 5:RoleID, 10:RoleID, 25:RoleID"
        />
        <Toggle
          checked={c.stackRoleRewards}
          onChange={(v) => update({ stackRoleRewards: v })}
          label="Stack Role Rewards"
          description="Keep previous level roles when unlocking a higher level role."
        />
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Leveling Settings"
      />
    </ModulePage>
  );
}
