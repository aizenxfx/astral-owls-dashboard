"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Pin, MessageSquare, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  stickyChannelId: "",
  stickyTitle: "📌 Important Notice & Guidelines",
  stickyContent: "Please make sure to read <#rules> before chatting here. Be respectful and follow Discord ToS at all times!",
  stickyColor: "#3b82f6",
  repostAfterMessageCount: 5,
  cooldownSeconds: 10,
  deletePreviousImmediately: true,
};

export default function StickyMessagePage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "sticky", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/sticky`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Sticky Messages"
      description="Pin persistent messages to channels that automatically re-post at the bottom whenever new chat messages are sent."
      icon={Pin}
      iconColor="text-red-danger"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-red-danger">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-danger/20 text-red-danger border border-red-danger/40">NEW</span>
          <span className="text-white text-sm font-semibold">Auto-Repin Message Engine Active</span>
        </div>
      </div>

      <ConfigSection title="Sticky Target Channel">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Sticky Message"
          description="Automatically deletes old stickies and pins fresh at bottom of chat."
        />
        <TextInput
          label="Sticky Channel ID"
          value={c.stickyChannelId}
          onChange={(v) => update({ stickyChannelId: v })}
          placeholder="e.g. 123456789012345678"
        />
      </ConfigSection>

      <ConfigSection title="Message Content & Embed Design">
        <TextInput
          label="Sticky Embed Header / Title"
          value={c.stickyTitle}
          onChange={(v) => update({ stickyTitle: v })}
          placeholder="📌 Channel Rules / Warning"
        />
        <TextInput
          label="Sticky Message Body"
          value={c.stickyContent}
          onChange={(v) => update({ stickyContent: v })}
          multiline
          rows={4}
          placeholder="Enter message content..."
        />
      </ConfigSection>

      <ConfigSection title="Repost Frequency & Cooldowns">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Repost After (Message Count)"
            value={c.repostAfterMessageCount}
            onChange={(v) => update({ repostAfterMessageCount: v })}
            min={1}
            max={50}
            description="Re-posts sticky message after X chat messages sent by users."
          />
          <NumberInput
            label="Minimum Delay Cooldown (Seconds)"
            value={c.cooldownSeconds}
            onChange={(v) => update({ cooldownSeconds: v })}
            min={3}
            max={300}
            description="Prevents rapid spam during active chat floods."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Sticky Settings"
      />
    </ModulePage>
  );
}
