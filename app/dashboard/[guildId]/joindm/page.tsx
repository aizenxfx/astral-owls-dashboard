"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { MessageSquare, Mail, UserPlus, ShieldAlert, Sparkles, CheckCircle2 } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  dmMessage: "Hey **{user}**, welcome to **{server}**! 🎉\n\nPlease be sure to check out <#rules> and grab your roles. Enjoy your stay!",
  sendDelaySeconds: 5,
  useEmbed: true,
  embedTitle: "Welcome to {server}!",
  embedColor: "#3b82f6",
  embedThumbnail: true,
  ignoreBots: true,
};

export default function JoinDmPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "joindm", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/joindm`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Join DM Greeting"
      description="Send an automated private direct message to newly joined members with server rules, guidelines, and helpful links."
      icon={Mail}
      iconColor="text-blue-bright"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-blue-bright">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-bright/20 text-blue-bright border border-blue-bright/40">NEW</span>
          <span className="text-white text-sm font-semibold">Join Direct Messaging Dispatcher Active</span>
        </div>
      </div>

      <ConfigSection title="Master Switch & Delay">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Join DMs"
          description="Sends a direct message to every user upon joining the server."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <NumberInput
            label="Send Delay (Seconds)"
            value={c.sendDelaySeconds}
            onChange={(v) => update({ sendDelaySeconds: v })}
            min={0}
            max={60}
            description="Wait X seconds before sending DM to avoid Discord rate limits."
          />
          <Toggle
            checked={c.ignoreBots}
            onChange={(v) => update({ ignoreBots: v })}
            label="Ignore Bot Accounts"
            description="Do not attempt to send welcome DMs to bot users."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Message Content & Embed Design">
        <TextInput
          label="Direct Message Content"
          value={c.dmMessage}
          onChange={(v) => update({ dmMessage: v })}
          multiline
          rows={4}
          description="Variables: {user}, {username}, {server}, {membercount}"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <Toggle
            checked={c.useEmbed}
            onChange={(v) => update({ useEmbed: v })}
            label="Format as Rich Discord Embed"
          />
          <Toggle
            checked={c.embedThumbnail}
            onChange={(v) => update({ embedThumbnail: v })}
            label="Include Server Icon as Thumbnail"
          />
        </div>
        {c.useEmbed && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <TextInput
              label="Embed Title"
              value={c.embedTitle}
              onChange={(v) => update({ embedTitle: v })}
              placeholder="Welcome to {server}!"
            />
            <TextInput
              label="Embed Hex Color"
              value={c.embedColor}
              onChange={(v) => update({ embedColor: v })}
              placeholder="#3b82f6"
            />
          </div>
        )}
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Join DM Settings"
      />
    </ModulePage>
  );
}
