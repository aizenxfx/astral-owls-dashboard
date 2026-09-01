"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Settings, Shield, Eye, Zap, UserPlus,
  FileText, Crown, Users, Heart, MessageSquare, Gift,
  Code2, Database, ClipboardList, ChevronLeft, ChevronRight,
  Gavel, CheckCircle2, Wrench, Music2, Sparkles, Gamepad2,
  Ban, Server, Volume2, Ticket, UserCheck, Star, Hash,
  Radio, Bot, Rocket, Award, Pin, Lock, Boxes, Mail, Cake
} from "lucide-react";
import { useState } from "react";

const modules = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, href: "" },
  { id: "settings", label: "Server Settings", icon: Settings, href: "settings" },

  { id: "divider-main", label: "☁️ MAIN FEATURES", divider: true },
  { id: "antinuke", label: "Security", icon: Shield, href: "antinuke", badge: "security" },
  { id: "automod", label: "Automoderation", icon: Zap, href: "automod", isAutomod: true },
  { id: "utility", label: "Utility", icon: Wrench, href: "utility" },
  { id: "music", label: "Music", icon: Music2, href: "music" },
  { id: "autoresponder", label: "Autoreact & responder", icon: MessageSquare, href: "autoresponder" },
  { id: "moderation", label: "Moderation", icon: Gavel, href: "moderation" },
  { id: "autorole", label: "Autorole & Invc", icon: Users, href: "autorole" },
  { id: "fun", label: "Fun", icon: Sparkles, href: "fun" },
  { id: "games", label: "Games", icon: Gamepad2, href: "games" },
  { id: "ignore-channels", label: "Ignore Channels", icon: Ban, href: "ignore-channels" },
  { id: "server", label: "Server", icon: Server, href: "server" },
  { id: "voice", label: "Voice", icon: Volume2, href: "voice" },
  { id: "welcomer", label: "Welcomer", icon: UserPlus, href: "welcomer" },
  { id: "giveaway", label: "Giveaway", icon: Gift, href: "giveaway" },
  { id: "backup", label: "Backup Bot", icon: Database, href: "backup", badge: "new" },
  { id: "ticket", label: "Ticket", icon: Ticket, href: "ticket", badge: "new" },
  { id: "invite-tracker", label: "Invite Tracker", icon: UserCheck, href: "invite-tracker", badge: "new" },

  { id: "divider-extra", label: "📁 EXTRA FEATURES", divider: true },
  { id: "logging", label: "Advance Logging", icon: FileText, href: "logging" },
  { id: "vanityroles", label: "Vanityroles", icon: Star, href: "vanityroles" },
  { id: "counting", label: "Counting", icon: Hash, href: "counting", badge: "new" },
  { id: "j2c", label: "J2C", icon: Radio, href: "j2c", badge: "new" },
  { id: "ai", label: "AI", icon: Bot, href: "ai", badge: "new" },
  { id: "boost", label: "Boost", icon: Rocket, href: "boost", badge: "new" },
  { id: "leveling", label: "Leveling", icon: Award, href: "leveling", badge: "new" },
  { id: "sticky", label: "Sticky", icon: Pin, href: "sticky", badge: "new" },
  { id: "verification", label: "Verification", icon: CheckCircle2, href: "verification", badge: "new" },
  { id: "encryption", label: "Encryption", icon: Lock, href: "encryption", badge: "new" },
  { id: "minecraft", label: "Minecraft", icon: Boxes, href: "minecraft", badge: "new" },
  { id: "joindm", label: "Joindm", icon: Mail, href: "joindm", badge: "new" },
  { id: "birthday", label: "Birthday", icon: Cake, href: "birthday", badge: "new" },
  { id: "custom-role", label: "Customrole", icon: Crown, href: "custom-role" },

  { id: "divider-system", label: "🛠️ SYSTEM & TOOLS", divider: true },
  { id: "antibetray", label: "AntiBetray", icon: Eye, href: "antibetray", badge: "security" },
  { id: "embed-builder", label: "Embed Builder", icon: Code2, href: "embed-builder" },
  { id: "autoreact", label: "Autoreact", icon: Heart, href: "autoreact" },
  { id: "audit-logs", label: "Audit Logs", icon: ClipboardList, href: "audit-logs" },
];

interface SidebarProps {
  guildId: string;
}

export default function Sidebar({ guildId }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-navy-deep border-r border-navy-border transition-all duration-300 relative select-none",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo & Brand */}
      <div className={cn(
        "flex items-center gap-3 px-4 py-5 border-b border-navy-border bg-space-dark/40",
        collapsed && "justify-center px-2"
      )}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-cosmic via-purple-deep to-cyan-accent flex items-center justify-center text-xl shadow-glow-blue flex-shrink-0">
          🦉
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="font-bold text-white text-sm leading-tight tracking-tight flex items-center gap-1.5">
              <span>Asᴛʀᴀʟ Oᴡʟs</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-blue-cosmic/40 text-cyan-accent border border-cyan-accent/30 rounded font-semibold">BOT</span>
            </div>
            <div className="text-[11px] text-silver-muted font-medium truncate">Security & Control Center</div>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5 custom-scrollbar">
        {modules.map((mod) => {
          if ((mod as any).divider) {
            if (collapsed) return null;
            return (
              <div key={mod.id} className="px-3 pt-3.5 pb-1">
                <span className="text-[10px] font-bold tracking-widest text-silver-muted/70 uppercase flex items-center gap-1">
                  {mod.label}
                </span>
              </div>
            );
          }

          const href = `/dashboard/${guildId}${mod.href ? `/${mod.href}` : ""}`;
          const isActive = mod.href === ""
            ? pathname === `/dashboard/${guildId}`
            : pathname.startsWith(href);

          const isAutomod = (mod as any).isAutomod;
          const badge = (mod as any).badge;

          return (
            <Link
              key={mod.id}
              href={href}
              className={cn(
                "sidebar-item group relative",
                isActive && "active",
                isAutomod && !isActive && "hover:border-cyan-accent/30",
                isAutomod && isActive && "bg-gradient-to-r from-blue-cosmic/40 via-purple-deep/30 to-transparent border-cyan-accent/40 text-cyan-accent shadow-glow-cyan/20",
                collapsed && "justify-center px-2"
              )}
              title={collapsed ? mod.label : undefined}
            >
              {mod.icon && (
                <mod.icon className={cn(
                  "w-4 h-4 flex-shrink-0 transition-colors",
                  isActive ? (isAutomod ? "text-cyan-accent" : "text-blue-glow") : "text-silver-muted group-hover:text-silver-light"
                )} />
              )}
              {!collapsed && (
                <>
                  <span className={cn("flex-1 text-sm font-medium truncate", isAutomod && isActive && "text-white font-semibold")}>
                    {mod.label}
                  </span>
                  {isAutomod && (
                    <span className="text-[9px] font-extrabold bg-gradient-to-r from-blue-bright to-cyan-accent text-space-black rounded px-1.5 py-0.5 uppercase tracking-wider shadow-sm">
                      ACTIVE
                    </span>
                  )}
                  {badge === "new" && (
                    <span className="text-[8px] font-black bg-gradient-to-r from-rose-500 to-red-600 text-white rounded px-1.5 py-0.2 uppercase tracking-wide shadow-sm animate-pulse">
                      NEW
                    </span>
                  )}
                  {badge === "security" && (
                    <span className="text-[9px] font-bold bg-blue-cosmic/30 text-blue-glow border border-blue-cosmic/30 rounded px-1.5 py-0.5 uppercase tracking-wide">
                      SEC
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-16 w-6 h-6 rounded-full bg-navy-panel border border-navy-border flex items-center justify-center hover:bg-navy-card hover:border-blue-cosmic/40 transition-all z-10 shadow-md"
        aria-label="Toggle Sidebar"
      >
        {collapsed
          ? <ChevronRight className="w-3 h-3 text-silver-muted" />
          : <ChevronLeft className="w-3 h-3 text-silver-muted" />
        }
      </button>
    </aside>
  );
}

