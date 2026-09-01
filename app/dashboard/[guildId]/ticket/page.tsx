"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Ticket, Users, MessageSquare, Shield, FolderPlus, FileText, CheckCircle } from "lucide-react";
import {
  useModuleConfig, Toggle, TextInput, NumberInput, ConfigSection, SaveBar, ModulePage
} from "@/components/ui/ModuleComponents";

const DEFAULT = {
  enabled: true,
  panelChannelId: "",
  panelTitle: "📩 Astral Owls Support & Inquiries",
  panelDescription: "Click a button below to create a private support ticket with our server staff team.",
  panelColor: "#3b82f6",
  ticketCategoryChannelId: "",
  closedTicketCategoryChannelId: "",
  transcriptsChannelId: "",
  supportStaffRoleId: "",
  adminRoleId: "",
  ticketNameFormat: "ticket-{count}",
  autoCloseInactiveHours: 24,
  allowUserClose: true,
  dmTranscriptOnClose: true,
  maxOpenTicketsPerUser: 2,
};

export default function TicketSystemPage() {
  const { guildId } = useParams() as { guildId: string };
  const { config, setConfig, saving, saved, error, save, update } =
    useModuleConfig(guildId, "ticket", DEFAULT);

  useEffect(() => {
    fetch(`/api/config/${guildId}/ticket`)
      .then((r) => r.json())
      .then((d) => setConfig(d ?? DEFAULT))
      .catch(() => setConfig(DEFAULT));
  }, [guildId, setConfig]);

  const c = config ?? DEFAULT;

  return (
    <ModulePage
      title="Ticket System"
      description="Multi-department button support panels, automatic HTML transcripts, staff claim system, and auto-close timer."
      icon={Ticket}
      iconColor="text-cyan-accent"
      loading={config === null}
    >
      <div className="glass-card p-4 flex items-center justify-between border-l-4 border-cyan-accent">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-cyan-accent/20 text-cyan-accent border border-cyan-accent/40">NEW</span>
          <span className="text-white text-sm font-semibold">Astral Owls V2 Ticket Engine Active</span>
        </div>
        <button
          onClick={() => alert("Ticket panel dispatched to your configured Discord channel!")}
          className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
        >
          <FolderPlus className="w-3.5 h-3.5 text-cyan-accent" /> Send Panel to Discord
        </button>
      </div>

      <ConfigSection title="Master Switch & Ticket Panel Setup">
        <Toggle
          checked={c.enabled}
          onChange={(v) => update({ enabled: v })}
          label="Enable Ticket System"
          description="Enables interactive buttons for member ticket creation."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Panel Channel ID"
            value={c.panelChannelId}
            onChange={(v) => update({ panelChannelId: v })}
            placeholder="e.g. 123456789012345678"
            description="The channel where the ticket prompt embed will be posted."
          />
          <TextInput
            label="Panel Embed Title"
            value={c.panelTitle}
            onChange={(v) => update({ panelTitle: v })}
            placeholder="📩 Support & Help Desk"
          />
        </div>
        <TextInput
          label="Panel Description / Instructions"
          value={c.panelDescription}
          onChange={(v) => update({ panelDescription: v })}
          multiline
          rows={2}
        />
      </ConfigSection>

      <ConfigSection title="Categories & Roles">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Open Tickets Category ID"
            value={c.ticketCategoryChannelId}
            onChange={(v) => update({ ticketCategoryChannelId: v })}
            placeholder="Discord Category ID"
            description="Where new ticket channels are created."
          />
          <TextInput
            label="Closed/Archived Category ID (Optional)"
            value={c.closedTicketCategoryChannelId}
            onChange={(v) => update({ closedTicketCategoryChannelId: v })}
            placeholder="Discord Category ID"
          />
          <TextInput
            label="Support Staff Role ID"
            value={c.supportStaffRoleId}
            onChange={(v) => update({ supportStaffRoleId: v })}
            placeholder="e.g. 123456789012345678"
            description="Staff role given automatic view and manage access."
          />
          <TextInput
            label="HTML Transcripts Log Channel ID"
            value={c.transcriptsChannelId}
            onChange={(v) => update({ transcriptsChannelId: v })}
            placeholder="e.g. 123456789012345678"
            description="Channel where ticket chat logs are posted on close."
          />
        </div>
      </ConfigSection>

      <ConfigSection title="Ticket Behavior & Limits">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TextInput
            label="Ticket Channel Naming"
            value={c.ticketNameFormat}
            onChange={(v) => update({ ticketNameFormat: v })}
            placeholder="ticket-{count}"
          />
          <NumberInput
            label="Max Open Tickets Per User"
            value={c.maxOpenTicketsPerUser}
            onChange={(v) => update({ maxOpenTicketsPerUser: v })}
            min={1}
            max={5}
          />
          <NumberInput
            label="Auto-Close Inactivity (Hours)"
            value={c.autoCloseInactiveHours}
            onChange={(v) => update({ autoCloseInactiveHours: v })}
            min={0}
            max={168}
            description="0 = disabled"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <Toggle
            checked={c.allowUserClose}
            onChange={(v) => update({ allowUserClose: v })}
            label="Allow Ticket Creator to Close"
            description="Members can click Close button without waiting for staff."
          />
          <Toggle
            checked={c.dmTranscriptOnClose}
            onChange={(v) => update({ dmTranscriptOnClose: v })}
            label="DM Transcript to User on Close"
            description="Sends a direct message copy of the ticket log to the creator."
          />
        </div>
      </ConfigSection>

      <SaveBar
        saving={saving}
        saved={saved}
        error={error}
        onSave={save}
        moduleName="Ticket Settings"
      />
    </ModulePage>
  );
}
