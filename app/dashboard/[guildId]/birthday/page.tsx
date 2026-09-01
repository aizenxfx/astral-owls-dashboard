"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Cake, Gift, Calendar, Sparkles, Clock, Users } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, Select, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  announcementChannelId: "",
  birthdayRoleId: "",
  announcementMessage: "🎂 Happy Birthday to {user}! 🎉 Wishing you an incredible year ahead from everyone in **{server}**!",
  timezone: "UTC",
  announcementTime: "00:00",
  removeRoleAfter24h: true,
  allowUserSelfSet: true,
};

const TIMEZONES = [
  { value: "UTC", label: "UTC (Universal Time)" },
  { value: "America/New_York", label: "EST / EDT (Eastern Time)" },
  { value: "America/Los_Angeles", label: "PST / PDT (Pacific Time)" },
  { value: "Europe/London", label: "GMT / BST (London)" },
  { value: "Asia/Kolkata", label: "IST (India Standard Time)" },
  { value: "Asia/Tokyo", label: "JST (Tokyo)" },
];

export default function BirthdayPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "birthday", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/birthday`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Birthday Celebrations"
      description="Track member birthdays (>setbirthday), celebrate with server-wide announcements, and grant temporary Birthday VIP roles."
      icon={Cake}
      iconColor="text-pink-400"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-pink-400">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-pink-400/20 text-pink-400 border border-pink-400/40">NEW</span>
          <span className="text-white text-sm font-semibold">Automated Birthday Tracker Active</span>
        </div>
      </div>

      <ConfigSection title="Master Switch & Channels">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Birthday Celebrations"
          description="Enables >setbirthday command and daily birthday checks."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Announcement Channel ID"
            value={c.announcementChannelId}
            onChange={(v) => update({ announcementChannelId: v })}
            placeholder="e.g. 123456789012345678"
          />
          <TextInput
            label="Birthday Role ID (Granted for 24h)"
            value={c.birthdayRoleId}
            onChange={(v) => update({ birthdayRoleId: v })}
            placeholder="e.g. 123456789012345678"
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Announcement Message & Timing">
        <TextInput
          label="Celebration Message Template"
          value={c.announcementMessage}
          onChange={(v) => update({ announcementMessage: v })}
          multiline
          rows={3}
          description="Variables: {user}, {username}, {server}"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <Select
            label="Server Time Zone"
            value={c.timezone}
            options={TIMEZONES}
            onChange={(v) => update({ timezone: v })}
          />
          <TextInput
            label="Announcement Time (HH:MM)"
            value={c.announcementTime}
            onChange={(v) => update({ announcementTime: v })}
            placeholder="00:00"
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Role Management & Permissions">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Toggle
            checked={c.removeRoleAfter24h}
            onChange={(v) => update({ removeRoleAfter24h: v })}
            label="Automatically Remove Birthday Role After 24 Hours"
          />
          <Toggle
            checked={c.allowUserSelfSet}
            onChange={(v) => update({ allowUserSelfSet: v })}
            label="Allow Members to Set Own Birthday (>setbirthday)"
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Birthday Settings"
      />
    </ModulePage>
  );
}
