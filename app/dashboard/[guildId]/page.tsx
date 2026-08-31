"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  Shield, Users, Hash, Crown, Award, Star, BarChart3,
  Lock, CheckCircle, AlertTriangle, XCircle, Loader2,
  ServerCrash, Globe, Zap, Bot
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

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">Overview</h1>
        <p className="text-silver-muted text-sm">Real-time dashboard for {guild?.name}</p>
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
            <div className="flex-1">
              <h2 className="text-xl font-black text-white">{guild?.name}</h2>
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
    </div>
  );
}
