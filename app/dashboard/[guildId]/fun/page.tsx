"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Sparkles, Dices, Smile, MessageCircle, HelpCircle, Flame, Volume2, ShieldAlert } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  enable8Ball: true,
  enableMemes: true,
  enableRoast: true,
  enableCoinflip: true,
  enableRollDice: true,
  enableTruthOrDare: true,
  enableQuotes: true,
  enableSoundboard: true,
  allowNsfwMemes: false,
  funCooldownSec: 3,
  disabledChannels: "",
};

export default function FunPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "fun", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/fun`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Fun & Entertainment"
      description="Entertain your members with memes, 8ball, coinflips, truth or dare, roasts, and soundboards."
      icon={Sparkles}
      iconColor="text-purple-neon"
      loading={config === null}
    >
      <ConfigSection title="Master Switch & Restrictions">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Fun Commands"
          description="Master toggle to enable/disable all entertainment commands."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Command Cooldown (Seconds)"
            value={c.funCooldownSec}
            onChange={(v) => update({ funCooldownSec: v })}
            min={0}
            max={60}
            description="Prevents chat spam from rapid command triggering."
          />
          <TextInput
            label="Disabled Channel IDs (Comma separated)"
            value={c.disabledChannels}
            onChange={(v) => update({ disabledChannels: v })}
            placeholder="123456789, 987654321"
            description="Channels where fun commands will be muted."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Command Modules">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.enable8Ball}
            onChange={(v) => update({ enable8Ball: v })}
            label="🎱 Magic 8-Ball (>8ball)"
            description="Classic fortune-telling responses for member queries."
          />
          <Toggle
            checked={c.enableMemes}
            onChange={(v) => update({ enableMemes: v })}
            label="🎭 Random Memes (>meme)"
            description="Fetch trending high-upvote memes from Reddit."
          />
          <Toggle
            checked={c.enableRoast}
            onChange={(v) => update({ enableRoast: v })}
            label="🔥 Playful Roasts (>roast)"
            description="Lighthearted AI roasts for members."
          />
          <Toggle
            checked={c.enableCoinflip}
            onChange={(v) => update({ enableCoinflip: v })}
            label="🪙 Coin Flip (>coinflip / >cf)"
            description="Heads or Tails generator."
          />
          <Toggle
            checked={c.enableRollDice}
            onChange={(v) => update({ enableRollDice: v })}
            label="🎲 Roll Dice (>roll)"
            description="Roll d6, d20, or custom dice faces."
          />
          <Toggle
            checked={c.enableTruthOrDare}
            onChange={(v) => update({ enableTruthOrDare: v })}
            label="🎪 Truth or Dare (>tod)"
            description="Party icebreaker questions and dares."
          />
          <Toggle
            checked={c.enableQuotes}
            onChange={(v) => update({ enableQuotes: v })}
            label="💬 Anime & Inspiration Quotes (>quote)"
            description="Inspirational and iconic quotes."
          />
          <Toggle
            checked={c.enableSoundboard}
            onChange={(v) => update({ enableSoundboard: v })}
            label="🔊 Voice Soundboard (>sound)"
            description="Play soundboard clips directly in voice channels."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Content Safety">
        <Toggle
          checked={c.allowNsfwMemes}
          onChange={(v) => update({ allowNsfwMemes: v })}
          label="Allow NSFW Memes in Age-Restricted Channels"
          description="Never allows NSFW content in standard non-age-gated channels."
        />
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Fun Settings"
      />
    </ModulePage>
  );
}
