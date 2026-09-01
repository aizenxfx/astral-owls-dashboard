"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Hash, Plus, Trophy, Flame, AlertCircle, ShieldAlert, Sparkles } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  countingChannelId: "",
  currentCount: 0,
  highScore: 0,
  allowMath: true,
  preventDoubleCount: true,
  resetOnFail: true,
  antiRuinStreakSaves: 1,
  failReactionEmoji: "❌",
  successReactionEmoji: "✅",
  milestoneReactionEmoji: "🎉",
  failTimeoutMin: 5,
};

export default function CountingPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "counting", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/counting`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Counting Channel Game"
      description="Keep your community active with a dedicated counting channel, math expressions, streak saves, and high score tracking."
      icon={Hash}
      iconColor="text-blue-bright"
      loading={config === null}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-card p-5 border-l-4 border-blue-bright flex items-center justify-between">
          <div>
            <div className="text-xs uppercase text-silver-muted font-bold tracking-wider">Current Count</div>
            <div className="text-3xl font-black text-white">{c.currentCount}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-bright/10 text-blue-bright flex items-center justify-center font-black text-xl">
            #
          </div>
        </div>
        <div className="glass-card p-5 border-l-4 border-yellow-400 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase text-silver-muted font-bold tracking-wider">Server High Score</div>
            <div className="text-3xl font-black text-yellow-400">{c.highScore}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-yellow-400/10 text-yellow-400 flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
        </div>
      </div>

      <ConfigSection title="Master Switch & Channel">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Counting Game"
          description="Bot monitors messages in the counting channel and enforces sequential numbers."
        />
        <TextInput
          label="Counting Channel ID"
          value={c.countingChannelId}
          onChange={(v) => update({ countingChannelId: v })}
          placeholder="e.g. 123456789012345678"
        />
      </ConfigSection>

      <ConfigSection title="Game Rules & Mechanics">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.preventDoubleCount}
            onChange={(v) => update({ preventDoubleCount: v })}
            label="Prevent Same User Counting Twice in a Row"
            description="Forces members to alternate turns."
          />
          <Toggle
            checked={c.allowMath}
            onChange={(v) => update({ allowMath: v })}
            label="Allow Mathematical Expressions"
            description="Allows entries like `50+1`, `10*10`, or `sqrt(144)`."
          />
          <Toggle
            checked={c.resetOnFail}
            onChange={(v) => update({ resetOnFail: v })}
            label="Reset Count to 0 on Mistake"
            description="Ruined count resets back to 0 unless streak save is available."
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <NumberInput
            label="Anti-Ruin Streak Saves"
            value={c.antiRuinStreakSaves}
            onChange={(v) => update({ antiRuinStreakSaves: v })}
            min={0}
            max={5}
            description="Number of forgiven mistakes before count resets to 0."
          />
          <NumberInput
            label="Ruiner Timeout Penalty (Minutes)"
            value={c.failTimeoutMin}
            onChange={(v) => update({ failTimeoutMin: v })}
            min={0}
            max={60}
            description="0 = disabled"
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Counting Settings"
      />
    </ModulePage>
  );
}
