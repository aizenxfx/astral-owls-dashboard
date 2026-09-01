"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Shield, Users, Hash, Crown, Award, Star, BarChart3,
  Lock, CheckCircle, AlertTriangle, XCircle, Loader2,
  ServerCrash, Globe, Zap, Bot, Wrench, Music2, MessageSquare,
  Gavel, Sparkles, Gamepad2, Ban, Server, Volume2, UserPlus,
  Gift, Ticket, UserCheck, Radio, Rocket, Pin, CheckCircle2,
  Boxes, Mail, Cake, ArrowRight, Eye, Code2, Database, ClipboardList, Heart,
  FileText
} from "lucide-react";
import { calcProtectionScore, protectionLabel, formatNumber } from "@/lib/utils";

interface GuildData {
  id: string; name: string; icon: string | null;
  memberCount: number; channelCount: number; roleCount: number;
  verificationLevel: number; boostLevel: number; boostCount: number;
  features: string[]; createdAt: string;
}
interface ConfigData {
  antinuke?: { enabled: boolean }; antibetray?: { enabled: boolean };
  automod?: { enabled: boolean }; logging?: { enabled: boolean };
  welcomer?: { enabled?: boolean; welcomeEnabled?: boolean };
}

const VERIFY_LABELS = ["None", "Low", "Medium", "High", "Very High"];

function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const circumference = 2 * Math.PI * r;
  const dash = (score / 100) * circumference;
  const { label, color } = protectionLabel(score);
  const strokeColor =
    score <= 39 ? "#ef4444" :
    score <= 70 ? "#f59e0b" :
    score <= 90 ? "#3b82f6" : "#10b981";

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#1a2540" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={r} fill="none"
          stroke={strokeColor} strokeWidth="10"
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${strokeColor})`, transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black text-white">{score}%</span>
        <span className={`text-xs font-bold ${color}`}>{label}</span>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  const { guildId } = useParams() as { guildId: string };
  const [guild, setGuild] = useState<GuildData | null>(null);
  const [configs, setConfigs] = useState<ConfigData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/guilds/${guildId}`).then((r) => r.json()),
      fetch(`/api/config/${guildId}/antinuke`).then((r) => r.json()).catch(() => null),
      fetch(`/api/config/${guildId}/antibetray`).then((r) => r.json()).catch(() => null),
      fetch(`/api/config/${guildId}/automod`).then((r) => r.json()).catch(() => null),
      fetch(`/api/config/${guildId}/logging`).then((r) => r.json()).catch(() => null),
      fetch(`/api/config/${guildId}/welcomer`).then((r) => r.json()).catch(() => null),
    ]).then(([g, antinuke, antibetray, automod, logging, welcomer]) => {
      setGuild(g);
      setConfigs({ antinuke, antibetray, automod, logging, welcomer });
    }).finally(() => setLoading(false));
  }, [guildId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full py-24 gap-3 text-silver-muted">
        <Loader2 className="w-6 h-6 animate-spin" /> Loading overview…
      </div>
    );
  }

  const score = calcProtectionScore({
    antinukeEnabled: configs.antinuke?.enabled ?? false,
    antibetrayEnabled: configs.antibetray?.enabled ?? false,
    automodEnabled: configs.automod?.enabled ?? false,
    loggingEnabled: configs.logging?.enabled ?? false,
    welcomerEnabled: configs.welcomer?.welcomeEnabled ?? configs.welcomer?.enabled ?? false,
  });

  const securityModules = [
    { label: "Antinuke", enabled: configs.antinuke?.enabled ?? false, href: "antinuke", weight: "35%" },
    { label: "AntiBetray", enabled: configs.antibetray?.enabled ?? false, href: "antibetray", weight: "30%" },
    { label: "Automod", enabled: configs.automod?.enabled ?? false, href: "automod", weight: "20%" },
    { label: "Logging", enabled: configs.logging?.enabled ?? false, href: "logging", weight: "10%" },
    { label: "Welcomer", enabled: configs.welcomer?.welcomeEnabled ?? configs.welcomer?.enabled ?? false, href: "welcomer", weight: "5%" },
  ];

  const mainFeatures = [
    { label: "Security", desc: "Anti-Nuke, anti-raid & mass protection suite", icon: Shield, href: "antinuke", badge: "SEC", color: "text-blue-glow" },
    { label: "Automoderation", desc: "Anti-spam, bad words, mass mention & link filters", icon: Zap, href: "automod", badge: "ACTIVE", color: "text-cyan-accent" },
    { label: "Utility", desc: "AFK, message purge, reminders, math & lookups", icon: Wrench, href: "utility", color: "text-blue-bright" },
    { label: "Music", desc: "High-res player, 24/7 VC, equalizer & audio filters", icon: Music2, href: "music", color: "text-cyan-accent" },
    { label: "Autoreact & responder", desc: "Trigger-based auto-reactions and custom auto-replies", icon: MessageSquare, href: "autoresponder", color: "text-purple-neon" },
    { label: "Moderation", desc: "Timeouts, bans, kicks, warnings & case management", icon: Gavel, href: "moderation", color: "text-red-danger" },
    { label: "Autorole & Invc", desc: "Join roles for humans/bots & in-voice roles", icon: Users, href: "autorole", color: "text-green-success" },
    { label: "Fun", desc: "Memes, 8ball, coinflips, roasts, dice & soundboards", icon: Sparkles, href: "fun", color: "text-purple-neon" },
    { label: "Games", desc: "Trivia, TicTacToe, RPS, Connect4, Hangman & Blackjack", icon: Gamepad2, href: "games", color: "text-emerald-400" },
    { label: "Ignore Channels", desc: "Blacklist channels & roles from bot commands or XP", icon: Ban, href: "ignore-channels", color: "text-red-danger" },
    { label: "Server", desc: "Server settings, prefix & live voice stat counters", icon: Server, href: "server", color: "text-blue-glow" },
    { label: "Voice", desc: "Voice activity tracking, AFK mover & mass controls", icon: Volume2, href: "voice", color: "text-orange-warn" },
    { label: "Welcomer", desc: "Custom welcome cards, embeds, and goodbye alerts", icon: UserPlus, href: "welcomer", color: "text-green-success" },
    { label: "Giveaway", desc: "Interactive giveaways, requirements & winner rerolls", icon: Gift, href: "giveaway", color: "text-pink-400" },
    { label: "Backup Bot", desc: "Full server snapshots, 1-click restore & auto-backups", icon: Database, href: "backup", badge: "NEW", color: "text-cyan-accent" },
    { label: "Ticket", desc: "Multi-category support panels & HTML transcripts", icon: Ticket, href: "ticket", badge: "NEW", color: "text-cyan-accent" },
    { label: "Invite Tracker", desc: "Real-time invite attribution & top inviter ranks", icon: UserCheck, href: "invite-tracker", badge: "NEW", color: "text-emerald-400" },
  ];

  const extraFeatures = [
    { label: "Advance Logging", desc: "Detailed audit trails for messages, voice & roles", icon: FileText, href: "logging", color: "text-blue-glow" },
    { label: "Vanityroles", desc: "Status vanity URL detector & automated role rewards", icon: Star, href: "vanityroles", color: "text-yellow-400" },
    { label: "Counting", desc: "Counting game channel with streak saves & math mode", icon: Hash, href: "counting", badge: "NEW", color: "text-blue-bright" },
    { label: "J2C", desc: "Join to Create dynamic temporary voice channels", icon: Radio, href: "j2c", badge: "NEW", color: "text-purple-neon" },
    { label: "AI", desc: "Gemini 2.0 / GPT-4o chatbot channels & smart replies", icon: Bot, href: "ai", badge: "NEW", color: "text-cyan-accent" },
    { label: "Boost", desc: "Server boost announcements & custom booster roles", icon: Rocket, href: "boost", badge: "NEW", color: "text-pink-400" },
    { label: "Leveling", desc: "Chat & Voice XP, level-up rank cards & role rewards", icon: Award, href: "leveling", badge: "NEW", color: "text-yellow-400" },
    { label: "Sticky", desc: "Channel sticky messages that always stay at bottom", icon: Pin, href: "sticky", badge: "NEW", color: "text-red-danger" },
    { label: "Verification", desc: "Anti-bot gatekeeper captcha & button verification", icon: CheckCircle2, href: "verification", badge: "NEW", color: "text-emerald-400" },
    { label: "Encryption", desc: "AES-256 secret message encryption & ciphers", icon: Lock, href: "encryption", badge: "NEW", color: "text-cyan-accent" },
    { label: "Minecraft", desc: "Live Minecraft server player counter, MOTD & skins", icon: Boxes, href: "minecraft", badge: "NEW", color: "text-emerald-400" },
    { label: "Joindm", desc: "Automated welcome direct messages to new members", icon: Mail, href: "joindm", badge: "NEW", color: "text-blue-bright" },
    { label: "Birthday", desc: "Member birthday reminders & temporary VIP role", icon: Cake, href: "birthday", badge: "NEW", color: "text-pink-400" },
    { label: "Customrole", desc: "Personal VIP & Booster custom roles with hex colors", icon: Crown, href: "custom-role", color: "text-yellow-400" },
  ];

  return (
    <div className="p-6 space-y-8 animate-fade-in max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white mb-1">Control Center</h1>
          <p className="text-silver-muted text-sm">Real-time management dashboard for {guild?.name}</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-navy-card border border-navy-border text-xs text-silver-muted">
          <span className="w-2 h-2 rounded-full bg-green-success animate-pulse" />
          <span>Bot Prefix: <strong className="text-cyan-accent font-mono">&gt;</strong></span>
          <span className="text-navy-border">|</span>
          <span>Commands: <strong className="text-white">620</strong></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Server Info Card */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-start gap-5">
            {guild?.icon ? (
              <Image src={guild.icon} alt={guild.name ?? ""} width={72} height={72} className="rounded-2xl ring-2 ring-blue-cosmic/40" />
            ) : (
              <div className="w-18 h-18 rounded-2xl bg-navy-card border border-navy-border flex items-center justify-center text-2xl font-black text-blue-bright">
                {guild?.name?.[0]}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-black text-white truncate">{guild?.name}</h2>
              <p className="text-xs text-silver-muted font-mono mb-3">{guild?.id}</p>
              <div className="flex flex-wrap gap-2">
                {guild?.features?.slice(0, 5).map((f: string) => (
                  <span key={f} className="text-[10px] font-semibold bg-blue-cosmic/20 text-blue-glow border border-blue-cosmic/30 rounded px-2 py-0.5">
                    {f.replace(/_/g, " ")}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            {[
              { icon: Users, label: "Members", value: formatNumber(guild?.memberCount ?? 0), color: "text-blue-bright" },
              { icon: Hash, label: "Channels", value: guild?.channelCount ?? 0, color: "text-cyan-accent" },
              { icon: Crown, label: "Roles", value: guild?.roleCount ?? 0, color: "text-purple-neon" },
              { icon: Award, label: "Boost Level", value: `Lv.${guild?.boostLevel ?? 0}`, color: "text-orange-warn" },
            ].map((s) => (
              <div key={s.label} className="bg-navy-deep/60 rounded-xl p-4 border border-navy-border/50">
                <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
                <div className="text-xl font-black text-white">{s.value}</div>
                <div className="text-xs text-silver-muted">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-navy-deep/60 rounded-xl p-4 border border-navy-border/50">
              <div className="text-xs text-silver-muted mb-1">Verification Level</div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-blue-bright" />
                <span className="font-semibold text-white">
                  {VERIFY_LABELS[guild?.verificationLevel ?? 0]}
                </span>
              </div>
            </div>
            <div className="bg-navy-deep/60 rounded-xl p-4 border border-navy-border/50">
              <div className="text-xs text-silver-muted mb-1">Server Boosts</div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-orange-warn" />
                <span className="font-semibold text-white">{guild?.boostCount ?? 0} boosts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Protection Score */}
        <div className="glass-card p-6 flex flex-col items-center">
          <h3 className="font-bold text-white mb-1 self-start">Protection Score</h3>
          <p className="text-xs text-silver-muted mb-6 self-start">
            Based on enabled security modules
          </p>
          <ScoreRing score={score} />
          <div className="w-full mt-6 space-y-2.5">
            {securityModules.map((m) => (
              <div key={m.label} className="flex items-center gap-3">
                {m.enabled
                  ? <CheckCircle className="w-4 h-4 text-green-success flex-shrink-0" />
                  : <XCircle className="w-4 h-4 text-red-danger flex-shrink-0" />
                }
                <span className={`text-sm flex-1 ${m.enabled ? "text-white" : "text-silver-muted"}`}>
                  {m.label}
                </span>
                <span className="text-xs text-silver-muted">{m.weight}</span>
              </div>
            ))}
          </div>
          {score < 70 && (
            <div className="mt-4 flex items-start gap-2 bg-orange-warn/10 border border-orange-warn/25 rounded-xl p-3 w-full">
              <AlertTriangle className="w-4 h-4 text-orange-warn flex-shrink-0 mt-0.5" />
              <p className="text-xs text-orange-warn leading-relaxed">
                Enable more modules to increase your server's protection score.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ☁️ Main Features Hub */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <span>☁️</span> Main Features
          </h2>
          <span className="text-xs text-silver-muted">16 modules</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {mainFeatures.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.label}
                href={`/dashboard/${guildId}/${m.href}`}
                className="glass-card p-4 hover:border-blue-cosmic/50 hover:bg-navy-card/80 transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="w-9 h-9 rounded-xl bg-navy-deep border border-navy-border flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className={`w-4 h-4 ${m.color}`} />
                    </div>
                    {m.badge === "NEW" && (
                      <span className="text-[8px] font-black bg-gradient-to-r from-rose-500 to-red-600 text-white rounded px-1.5 py-0.5 uppercase tracking-wide">
                        NEW
                      </span>
                    )}
                    {m.badge === "ACTIVE" && (
                      <span className="text-[8px] font-extrabold bg-cyan-accent text-space-black rounded px-1.5 py-0.5 uppercase tracking-wide">
                        ACTIVE
                      </span>
                    )}
                    {m.badge === "SEC" && (
                      <span className="text-[8px] font-bold bg-blue-cosmic/40 text-blue-glow border border-blue-cosmic/30 rounded px-1.5 py-0.5 uppercase tracking-wide">
                        SEC
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-white text-sm group-hover:text-cyan-accent transition-colors">
                    {m.label}
                  </h3>
                  <p className="text-xs text-silver-muted mt-1 line-clamp-2 leading-relaxed">
                    {m.desc}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-navy-border/40 flex items-center justify-between text-xs text-silver-muted group-hover:text-blue-bright transition-colors">
                  <span>Configure</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 📁 Extra Features Hub */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <span>📁</span> Extra Features
          </h2>
          <span className="text-xs text-silver-muted">14 modules</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {extraFeatures.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.label}
                href={`/dashboard/${guildId}/${m.href}`}
                className="glass-card p-4 hover:border-purple-deep/50 hover:bg-navy-card/80 transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="w-9 h-9 rounded-xl bg-navy-deep border border-navy-border flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className={`w-4 h-4 ${m.color}`} />
                    </div>
                    {m.badge === "NEW" && (
                      <span className="text-[8px] font-black bg-gradient-to-r from-rose-500 to-red-600 text-white rounded px-1.5 py-0.5 uppercase tracking-wide">
                        NEW
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-white text-sm group-hover:text-purple-neon transition-colors">
                    {m.label}
                  </h3>
                  <p className="text-xs text-silver-muted mt-1 line-clamp-2 leading-relaxed">
                    {m.desc}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-navy-border/40 flex items-center justify-between text-xs text-silver-muted group-hover:text-purple-neon transition-colors">
                  <span>Configure</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

