"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { UserCheck, Users, Award, ShieldAlert, BarChart3, Link as LinkIcon } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  logChannelId: "",
  joinMessage: "{user} joined using invite code `{code}` invited by {inviter} (Total: **{invites}** invites)",
  leaveMessage: "{user} left the server. Invited by {inviter} (Now has **{invites}** invites)",
  vanityMessage: "{user} joined using the server's **Vanity URL**!",
  unknownMessage: "{user} joined, but I could not trace the invite source.",
  fakeAccountMinAgeDays: 3,
  subtractLeaves: true,
  detectVanity: true,
  leaderboardTopCount: 10,
};

export default function InviteTrackerPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "invite-tracker", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/invite-tracker`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Invite Tracker & Leaderboards"
      description="Track which invite codes members use, detect fake/alt accounts, award bonus invites, and display top inviter leaderboards."
      icon={UserCheck}
      iconColor="text-emerald-400"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-emerald-400">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-400/20 text-emerald-400 border border-emerald-400/40">NEW</span>
          <span className="text-white text-sm font-semibold">Real-Time Invite Cache Synced</span>
        </div>
      </div>

      <ConfigSection title="Master Switch & Log Channel">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Invite Tracking Engine"
          description="Monitors guild invite changes and attributes every join to the inviter."
        />
        <TextInput
          label="Invite Logs Channel ID"
          value={c.logChannelId}
          onChange={(v) => update({ logChannelId: v })}
          placeholder="e.g. 123456789012345678"
          description="Channel where member join/leave invite attributions are posted."
        />
      </ConfigSection>

      <ConfigSection title="Join & Leave Notification Formats">
        <TextInput
          label="Join Message Template"
          value={c.joinMessage}
          onChange={(v) => update({ joinMessage: v })}
          multiline
          rows={2}
          description="Variables: {user}, {username}, {inviter}, {code}, {invites}"
        />
        <TextInput
          label="Leave Message Template"
          value={c.leaveMessage}
          onChange={(v) => update({ leaveMessage: v })}
          multiline
          rows={2}
        />
        <TextInput
          label="Vanity URL Join Message"
          value={c.vanityMessage}
          onChange={(v) => update({ vanityMessage: v })}
          multiline
          rows={2}
        />
      </ConfigSection>

      <ConfigSection title="Anti-Fake & Accounting Rules">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Fake / Alt Account Minimum Age (Days)"
            value={c.fakeAccountMinAgeDays}
            onChange={(v) => update({ fakeAccountMinAgeDays: v })}
            min={0}
            max={30}
            description="Accounts younger than X days are marked as Fake and don't count towards inviter's total."
          />
          <Toggle
            checked={c.subtractLeaves}
            onChange={(v) => update({ subtractLeaves: v })}
            label="Subtract Invites When Members Leave"
            description="Deducts 1 regular invite if an invited user leaves the server."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Invite Tracker"
      />
    </ModulePage>
  );
}
