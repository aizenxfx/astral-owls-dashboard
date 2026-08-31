"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { UserPlus, Info } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const VARIABLES = [
  { v: "{user}", desc: "Mentions the user" },
  { v: "{username}", desc: "Username without mention" },
  { v: "{server}", desc: "Server name" },
  { v: "{membercount}", desc: "Total member count" },
];

const DEFAULT = {
  welcomeEnabled: false, welcomeChannelId: "",
  welcomeMessage: "Welcome to the server, {user}!",
  welcomeEmbed: true, welcomeEmbedColor: "#5865F2",
  welcomeEmbedTitle: "Welcome!",
  welcomeEmbedImage: "", welcomeEmbedThumbnail: true,
  dmEnabled: false, dmMessage: "Welcome to {server}, {user}!",
  leaveEnabled: false, leaveChannelId: "",
  leaveMessage: "{user} has left the server.",
  leaveEmbed: false, leaveEmbedColor: "#FF4444",
};

export default function WelcomerPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "welcomer", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/welcomer`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Welcomer"
      description="Greet new members and acknowledge those who leave."
      icon={UserPlus}
      iconColor="text-green-success"
      loading={config === null}
    >
      {/* Variable reference */}
      <div className="glass-card p-4 flex flex-wrap gap-3 items-center">
        <Info className="w-4 h-4 text-cyan-accent flex-shrink-0" />
        <span className="text-xs text-silver-muted">Available variables:</span>
        {VARIABLES.map((v) => (
          <span key={v.v} className="text-xs font-mono bg-navy-deep border border-navy-border rounded px-2 py-0.5 text-cyan-accent"
            title={v.desc}>{v.v}</span>
        ))}
      </div>

      {/* Welcome */}
      <ConfigSection title="Welcome Message">
        <Toggle checked={c.welcomeEnabled} onChange={(v) => update({ welcomeEnabled: v })}
          label="Enable Welcome Messages" description="Send a message when a new member joins." />
        <TextInput label="Welcome Channel ID" value={c.welcomeChannelId}
          onChange={(v) => update({ welcomeChannelId: v })}
          placeholder="Enter channel ID…" />
        <TextInput label="Welcome Message" value={c.welcomeMessage}
          onChange={(v) => update({ welcomeMessage: v })}
          multiline rows={3} placeholder="Welcome, {user}!" />
        <Toggle checked={c.welcomeEmbed} onChange={(v) => update({ welcomeEmbed: v })}
          label="Send as Embed" description="Display the welcome message as a rich embed." />
        {c.welcomeEmbed && (
          <>
            <TextInput label="Embed Title" value={c.welcomeEmbedTitle}
              onChange={(v) => update({ welcomeEmbedTitle: v })} placeholder="Welcome!" />
            <div>
              <label className="block text-sm font-semibold text-white mb-1">Embed Color</label>
              <input type="color" value={c.welcomeEmbedColor}
                onChange={(e) => update({ welcomeEmbedColor: e.target.value })}
                className="w-12 h-10 rounded-lg border border-navy-border bg-navy-deep cursor-pointer" />
            </div>
            <Toggle checked={c.welcomeEmbedThumbnail} onChange={(v) => update({ welcomeEmbedThumbnail: v })}
              label="Show User Avatar as Thumbnail" />
          </>
        )}
      </ConfigSection>

      {/* DM */}
      <ConfigSection title="Welcome DM">
        <Toggle checked={c.dmEnabled} onChange={(v) => update({ dmEnabled: v })}
          label="Send Welcome DM" description="Send a direct message to new members." />
        <TextInput label="DM Message" value={c.dmMessage}
          onChange={(v) => update({ dmMessage: v })}
          multiline rows={3} placeholder="Welcome to {server}!" />
      </ConfigSection>

      {/* Leave */}
      <ConfigSection title="Leave Message">
        <Toggle checked={c.leaveEnabled} onChange={(v) => update({ leaveEnabled: v })}
          label="Enable Leave Messages" description="Send a message when a member leaves." />
        <TextInput label="Leave Channel ID" value={c.leaveChannelId}
          onChange={(v) => update({ leaveChannelId: v })} placeholder="Enter channel ID…" />
        <TextInput label="Leave Message" value={c.leaveMessage}
          onChange={(v) => update({ leaveMessage: v })} multiline rows={2} />
        <Toggle checked={c.leaveEmbed} onChange={(v) => update({ leaveEmbed: v })}
          label="Send Leave as Embed" />
        {c.leaveEmbed && (
          <div>
            <label className="block text-sm font-semibold text-white mb-1">Leave Embed Color</label>
            <input type="color" value={c.leaveEmbedColor}
              onChange={(e) => update({ leaveEmbedColor: e.target.value })}
              className="w-12 h-10 rounded-lg border border-navy-border bg-navy-deep cursor-pointer" />
          </div>
        )}
      </ConfigSection>

      <SaveBar saving={saving} saved={saved} error={error} onSave={save} moduleName="Welcomer" />
    </ModulePage>
  );
}
