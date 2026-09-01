"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Gamepad2, Trophy, Flame, Coins, Zap, Swords, Play } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  enableTrivia: true,
  enableTicTacToe: true,
  enableRPS: true,
  enableConnect4: true,
  enableHangman: true,
  enableBlackjack: true,
  triviaRewardXP: 50,
  gameTimeoutSec: 60,
  bettingAllowed: true,
  maxBetAmount: 10000,
  dedicatedGameChannelId: "",
};

export default function GamesPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "games", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/games`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Mini Games & Economy"
      description="Interactive Discord games with buttons: Trivia, TicTacToe, Rock-Paper-Scissors, Connect4, Hangman, and Blackjack."
      icon={Gamepad2}
      iconColor="text-emerald-400"
      loading={config === null}
    >
      <ConfigSection title="Master Switch & Settings">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Mini-Games"
          description="Enables interactive multiplayer and solo games with Discord UI components."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Dedicated Game Channel ID (Optional)"
            value={c.dedicatedGameChannelId}
            onChange={(v) => update({ dedicatedGameChannelId: v })}
            placeholder="e.g. 123456789012345678"
            description="Keep other chat channels clean by restricting games to one channel."
          />
          <NumberInput
            label="Move Timeout (Seconds)"
            value={c.gameTimeoutSec}
            onChange={(v) => update({ gameTimeoutSec: v })}
            min={15}
            max={300}
            description="Time players have before forfeit due to inactivity."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Available Games">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.enableTrivia}
            onChange={(v) => update({ enableTrivia: v })}
            label="🧠 Trivia Quiz (>trivia)"
            description="Over 5,000 multi-category trivia questions."
          />
          <Toggle
            checked={c.enableTicTacToe}
            onChange={(v) => update({ enableTicTacToe: v })}
            label="❌⭕ Tic-Tac-Toe (>ttt @user)"
            description="Play against friends or the AI bot with buttons."
          />
          <Toggle
            checked={c.enableRPS}
            onChange={(v) => update({ enableRPS: v })}
            label="✂️ Rock Paper Scissors (>rps)"
            description="Quick button duel with coin wagers."
          />
          <Toggle
            checked={c.enableConnect4}
            onChange={(v) => update({ enableConnect4: v })}
            label="🔴 Connect 4 (>connect4)"
            description="Classic 7x6 board game with emoji UI."
          />
          <Toggle
            checked={c.enableHangman}
            onChange={(v) => update({ enableHangman: v })}
            label="🔤 Hangman (>hangman)"
            description="Guess English words before running out of attempts."
          />
          <Toggle
            checked={c.enableBlackjack}
            onChange={(v) => update({ enableBlackjack: v })}
            label="♠️ Blackjack 21 (>blackjack)"
            description="Casino card table against the bot dealer."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Rewards & Wagers">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Trivia XP Winner Bonus"
            value={c.triviaRewardXP}
            onChange={(v) => update({ triviaRewardXP: v })}
            min={0}
            max={500}
            description="XP awarded towards the Leveling module on correct answer."
          />
          <Toggle
            checked={c.bettingAllowed}
            onChange={(v) => update({ bettingAllowed: v })}
            label="Allow Coin Wagers in Duels"
            description="Allow users to bet virtual currency on match outcomes."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Game Settings"
      />
    </ModulePage>
  );
}
