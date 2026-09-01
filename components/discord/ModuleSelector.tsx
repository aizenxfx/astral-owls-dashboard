"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Shield,
  Bot,
  Link2,
  HeartHandshake,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Home,
  Check,
  Terminal,
  Sparkles,
  Search,
  ExternalLink
} from "lucide-react";

export interface CommandItem {
  name: string;
  syntax: string;
  description: string;
  permissions?: string;
}

export interface ModuleData {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  iconBg?: string;
  badgeColor?: string;
  commands: CommandItem[];
}

export const MODULES_DATA: ModuleData[] = [
  {
    id: "home",
    name: "Home",
    description: "Return to the Main Help Overview",
    icon: Home,
    iconBg: "bg-zinc-800 text-zinc-300",
    commands: []
  },
  {
    id: "antinuke",
    name: "Antinuke",
    description: "Get All Antinuke Commands",
    icon: Shield,
    iconBg: "bg-emerald-950/60 text-emerald-400 border border-emerald-800/40",
    badgeColor: "emerald",
    commands: [
      { name: "antinuke enable", syntax: ">antinuke enable", description: "Enable full anti-nuke protection across all channels, roles, and webhooks", permissions: "Server Owner" },
      { name: "antinuke disable", syntax: ">antinuke disable", description: "Disable server anti-nuke protection", permissions: "Server Owner" },
      { name: "antinuke config", syntax: ">antinuke config", description: "Inspect active anti-nuke triggers, thresholds, and punishment modes", permissions: "Administrator" },
      { name: "whitelist add", syntax: ">whitelist <@user>", description: "Whitelist trusted staff member from anti-nuke actions", permissions: "Server Owner / Extra Owner" },
      { name: "whitelist remove", syntax: ">unwhitelist <@user>", description: "Remove member from anti-nuke whitelist", permissions: "Server Owner / Extra Owner" },
      { name: "extraowner set", syntax: ">extraowner set <@user>", description: "Assign trusted co-owner with full bypass privileges", permissions: "Server Owner Only" },
      { name: "nightmode enable", syntax: ">nightmode enable", description: "Automatically lock critical server perms during off-hours", permissions: "Server Owner" }
    ]
  },
  {
    id: "automod",
    name: "AutoMod",
    description: "Get All Automod Commands",
    icon: Bot,
    iconBg: "bg-blue-950/60 text-blue-400 border border-blue-800/40",
    badgeColor: "blue",
    commands: [
      { name: "automod enable", syntax: ">automod enable", description: "Enable automated rule-based content moderation engine", permissions: "Administrator" },
      { name: "automod punishment", syntax: ">automod punishment <mute/kick/ban>", description: "Set default punishment for rule breakers", permissions: "Administrator" },
      { name: "antispam threshold", syntax: ">antispam threshold <limit>", description: "Set message rate limit before trigger", permissions: "Manage Messages" },
      { name: "blacklistword add", syntax: ">blacklistword add <phrase>", description: "Add prohibited keyword or link pattern to filter", permissions: "Manage Guild" },
      { name: "antilink enable", syntax: ">antilink enable", description: "Block unauthorized invite and phishing URLs", permissions: "Manage Guild" }
    ]
  },
  {
    id: "automations",
    name: "Automations",
    description: "Get All Automations Commands",
    icon: Link2,
    iconBg: "bg-purple-950/60 text-purple-400 border border-purple-800/40",
    badgeColor: "purple",
    commands: [
      { name: "autoreact add", syntax: ">autoreact add <#channel> <emoji>", description: "Automatically react to new messages with specified emoji", permissions: "Manage Channels" },
      { name: "autoreact list", syntax: ">autoreact list", description: "Display all active channel auto-reactions", permissions: "Manage Channels" },
      { name: "sticky set", syntax: ">sticky set <message>", description: "Pins a sticky message that stays at the bottom of the channel", permissions: "Manage Messages" },
      { name: "fastgreet set", syntax: ">fastgreet #channel <msg>", description: "Send instantaneous lightning greet on member arrival", permissions: "Manage Guild" }
    ]
  },
  {
    id: "autoresponder",
    name: "Autoresponder",
    description: "Get All Autoresponder Commands",
    icon: HeartHandshake,
    iconBg: "bg-pink-950/60 text-pink-400 border border-pink-800/40",
    badgeColor: "pink",
    commands: [
      { name: "autoresponder create", syntax: ">ar create <trigger> - <reply>", description: "Create automatic chatbot keyword trigger response", permissions: "Manage Guild" },
      { name: "autoresponder list", syntax: ">ar list", description: "Display all configured auto-responder triggers", permissions: "Manage Guild" },
      { name: "autoresponder delete", syntax: ">ar delete <id>", description: "Delete specific auto-responder entry", permissions: "Manage Guild" },
      { name: "autoresponder raw", syntax: ">ar raw <id>", description: "Inspect raw markdown / embed payload of auto-responder", permissions: "Manage Guild" }
    ]
  },
  {
    id: "customrole",
    name: "CustomRole",
    description: "Get All CustomRole Commands",
    icon: UserCheck,
    iconBg: "bg-amber-950/60 text-amber-400 border border-amber-800/40",
    badgeColor: "amber",
    commands: [
      { name: "customrole create", syntax: ">cr create <name> <color_hex>", description: "Create and grant a custom personalized badge role", permissions: "Manage Roles" },
      { name: "customrole icon", syntax: ">cr icon <role> <emoji/url>", description: "Set custom role display icon (Boost Level 2+)", permissions: "Manage Roles" },
      { name: "customrole rename", syntax: ">cr rename <role> <new_name>", description: "Change display name of custom role", permissions: "Manage Roles" },
      { name: "customrole delete", syntax: ">cr delete <role>", description: "Delete customized role from guild", permissions: "Manage Roles" }
    ]
  }
];

export default function DiscordModuleSelector() {
  const [isOpen, setIsOpen] = useState(true);
  const [selectedModule, setSelectedModule] = useState<ModuleData>(MODULES_DATA[1]); // Antinuke default
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter modules based on search
  const filteredModules = MODULES_DATA.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full max-w-xl mx-auto font-sans antialiased select-none">
      {/* Outer Panel Container */}
      <div
        ref={dropdownRef}
        className="rounded-xl overflow-hidden border border-[#232428] bg-[#111214] shadow-2xl transition-all duration-200"
        style={{
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.04)"
        }}
      >
        {/* Module List (Scrollable Menu) */}
        {isOpen && (
          <div className="p-1.5 transition-all duration-200">
            {/* Optional search input */}
            <div className="px-2 pt-1.5 pb-2">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 absolute left-2.5 text-[#949ba4] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter modules..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#1e1f22] text-[#dbdee1] placeholder-[#80848e] text-xs rounded-md pl-8 pr-3 py-1.5 outline-none border border-[#2b2d31] focus:border-[#5865f2] transition-colors"
                />
              </div>
            </div>

            {/* Scrollable Items Container */}
            <div className="max-h-[290px] overflow-y-auto space-y-0.5 pr-1 discord-scrollbar">
              {filteredModules.map((module) => {
                const Icon = module.icon;
                const isSelected = selectedModule.id === module.id;

                return (
                  <button
                    key={module.id}
                    onClick={() => {
                      setSelectedModule(module);
                      // keep open or toggle based on UX
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-all duration-150 group ${
                      isSelected
                        ? "bg-[#2b2d31] text-[#f2f3f5]"
                        : "hover:bg-[#1e1f22] text-[#dbdee1] hover:text-[#f2f3f5]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Icon container */}
                      <div
                        className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                          module.iconBg || "bg-[#2b2d31] text-[#dbdee1]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      {/* Title and Subtitle */}
                      <div className="truncate">
                        <div className="text-[13px] font-semibold leading-tight text-[#f2f3f5] group-hover:text-white">
                          {module.name}
                        </div>
                        <div className="text-[11px] leading-tight text-[#949ba4] group-hover:text-[#dbdee1] truncate mt-0.5">
                          {module.description}
                        </div>
                      </div>
                    </div>

                    {/* Active checkmark */}
                    {isSelected && (
                      <div className="w-4 h-4 rounded-full bg-[#5865f2] flex items-center justify-center shrink-0 ml-2">
                        <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}

              {filteredModules.length === 0 && (
                <div className="py-6 text-center text-xs text-[#949ba4]">
                  No matching module found.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bottom Full-Width Trigger Button */}
        <div className="border-t border-[#1e1f22] p-1.5 bg-[#0e0f11]">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#18191c] hover:bg-[#1e1f22] text-[#dbdee1] hover:text-white border border-[#2b2d31] hover:border-[#35373c] transition-all duration-150 group"
          >
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide">
              <span className="text-[#949ba4] group-hover:text-white transition-colors">❯</span>
              <span>Select Module From Here</span>
            </div>
            <div className="text-[#949ba4] group-hover:text-white transition-transform duration-200">
              {isOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Selected Module Commands Viewer Panel */}
      <div className="mt-4 rounded-xl border border-[#232428] bg-[#111214] p-4 shadow-xl transition-all">
        <div className="flex items-center justify-between pb-3 border-b border-[#1e1f22]">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-7 h-7 rounded-md flex items-center justify-center ${
                selectedModule.iconBg || "bg-[#2b2d31] text-[#dbdee1]"
              }`}
            >
              {React.createElement(selectedModule.icon, { className: "w-4 h-4" })}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                {selectedModule.name} Commands
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1e1f22] text-[#949ba4] border border-[#2b2d31]">
                  {selectedModule.commands.length} Commands
                </span>
              </h3>
              <p className="text-xs text-[#949ba4]">{selectedModule.description}</p>
            </div>
          </div>
        </div>

        {/* Commands List Grid */}
        <div className="mt-3 space-y-2">
          {selectedModule.commands.length > 0 ? (
            selectedModule.commands.map((cmd, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-[#18191c] hover:bg-[#1e1f22] border border-[#232428] transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/30">
                      {cmd.syntax}
                    </span>
                    {cmd.permissions && (
                      <span className="text-[10px] font-semibold text-[#f59e0b] bg-amber-950/30 px-1.5 py-0.2 rounded border border-amber-800/20">
                        {cmd.permissions}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[#949ba4] mt-1 pl-0.5">{cmd.description}</p>
              </div>
            ))
          ) : (
            <div className="py-6 text-center space-y-1">
              <Sparkles className="w-6 h-6 text-[#5865f2] mx-auto opacity-70" />
              <p className="text-xs text-[#dbdee1] font-medium">Main Help Overview Active</p>
              <p className="text-[11px] text-[#80848e]">
                Select any category from the module selector above to view dedicated subcommands.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Exact Requested Footer Attribution */}
      <div className="mt-3 text-center">
        <p className="text-[11px] font-medium tracking-wider text-[#5c5f66] uppercase hover:text-[#80848e] transition-colors">
          Powered By Zynar Development™ | Designed By Iylxn
        </p>
      </div>

      {/* Discord Custom Scrollbar Styles */}
      <style jsx global>{`
        .discord-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .discord-scrollbar::-webkit-scrollbar-track {
          background: #111214;
          border-radius: 4px;
        }
        .discord-scrollbar::-webkit-scrollbar-thumb {
          background: #2b2d31;
          border-radius: 4px;
        }
        .discord-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #35373c;
        }
      `}</style>
    </div>
  );
}
