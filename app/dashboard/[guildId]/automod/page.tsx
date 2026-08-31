"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import {
  Zap, Shield, ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle, XCircle,
  Settings2, RefreshCw, Download, RotateCcw, Search, Plus, Trash2, Edit3,
  Sliders, MessageSquare, Ban, Clock, Eye, AlertOctagon, Link2, Filter,
  FileText, ArrowRight, ExternalLink, ChevronRight, Activity, BellRing,
  HelpCircle, Check, Loader2, Sparkles, Flame, CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";

// Types
interface AutomodConfigData {
  id?: string;
  guildId?: string;
  enabled: boolean;

  // 9 Modules
  antiSpamEnabled: boolean;
  antiSpamPunishment: "warn" | "timeout" | "kick" | "ban";
  spamThreshold: number;
  spamWindowSeconds: number;
  duplicateThreshold: number;
  repeatedMsgThreshold: number;

  antiEmojiSpamEnabled: boolean;
  antiEmojiPunishment: "warn" | "timeout" | "kick" | "ban";
  maxEmojis: number;
  emojiWindowSeconds: number;

  antiMassMentionEnabled: boolean;
  antiMassMentionPunishment: "warn" | "timeout" | "kick" | "ban";
  maxUserMentions: number;
  maxRoleMentions: number;
  mentionThreshold: number;

  antiInviteSpamEnabled: boolean;
  antiInvitePunishment: "warn" | "timeout" | "kick" | "ban";
  filterInvites: boolean;

  badWordsEnabled: boolean;
  badWordsPunishment: "warn" | "timeout" | "kick" | "ban";
  badWordList: string;
  badWordStrictness: "low" | "medium" | "high";

  capsFilterEnabled: boolean;
  capsFilterPunishment: "warn" | "timeout" | "kick" | "ban";
  capsPercent: number;
  minCapsLength: number;

  duplicateMsgEnabled: boolean;
  duplicateMsgPunishment: "warn" | "timeout" | "kick" | "ban";
  duplicateLookbackSecs: number;

  repeatedCharsEnabled: boolean;
  repeatedCharsPunishment: "warn" | "timeout" | "kick" | "ban";
  maxRepeatedChars: number;

  nsfwFilterEnabled: boolean;
  nsfwFilterPunishment: "warn" | "timeout" | "kick" | "ban";
  nsfwSensitivity: "low" | "medium" | "high";

  // Links
  filterLinks: boolean;
  blockSuspiciousUrls: boolean;
  allowedDomains: string;
  blockedDomains: string;
  domainRules: string;

  // Actions
  deleteOffendingMsg: boolean;
  warnBeforeAction: boolean;
  warnThreshold: number;
  timeoutDuration: number;
  logChannelId: string | null;
  ignoredChannelIds: string;
  ignoredRoleIds: string;

  // Stats
  spamBlockedCount?: number;
  invitesBlockedCount?: number;
  linksBlockedCount?: number;
  badWordsFilteredCount?: number;
  capsFilteredCount?: number;
  nsfwFilteredCount?: number;
  massMentionsBlockedCount?: number;
  totalViolationsCount?: number;
  updatedAt?: string;
}

interface DomainRuleItem {
  id: string;
  domain: string;
  rule: "allow" | "block";
  reason: string;
  addedAt?: string;
}

interface ModerationLogItem {
  id: string;
  actionType: string;
  userId: string;
  username: string;
  userAvatar?: string | null;
  channelId: string;
  channelName?: string | null;
  module: string;
  punishment: string;
  reason: string;
  contentSnippet?: string | null;
  status: string;
  createdAt: string;
}

const PUNISHMENT_OPTIONS = [
  { value: "warn", label: "Warn User", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30" },
  { value: "timeout", label: "Timeout (Mute)", color: "text-blue-bright bg-blue-bright/10 border-blue-bright/30" },
  { value: "kick", label: "Kick from Server", color: "text-orange-warn bg-orange-warn/10 border-orange-warn/30" },
  { value: "ban", label: "Ban Permanently", color: "text-red-danger bg-red-danger/10 border-red-danger/30" },
];

export default function AutomodControlCenter() {
  const { guildId } = useParams() as { guildId: string };

  // Core state
  const [config, setConfig] = useState<AutomodConfigData | null>(null);
  const [originalConfig, setOriginalConfig] = useState<AutomodConfigData | null>(null);
  const [trustScore, setTrustScore] = useState<number>(0);
  const [securityLevel, setSecurityLevel] = useState<string>("High Risk");
  const [protectionCoverage, setProtectionCoverage] = useState<number>(0);
  const [riskFactors, setRiskFactors] = useState<string[]>([]);
  const [stats, setStats] = useState<any>({});

  // UI state
  const [activeTab, setActiveTab] = useState<"overview" | "modules" | "spam" | "links" | "filters" | "moderation" | "logs">("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [activeModalModule, setActiveModalModule] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Link management state
  const [newDomain, setNewDomain] = useState("");
  const [newDomainRule, setNewDomainRule] = useState<"allow" | "block">("allow");
  const [newDomainReason, setNewDomainReason] = useState("");
  const [domainSearch, setDomainSearch] = useState("");

  // Bad words input tag
  const [newWordInput, setNewWordInput] = useState("");

  // Logs state
  const [logs, setLogs] = useState<ModerationLogItem[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logSearch, setLogSearch] = useState("");
  const [logModuleFilter, setLogModuleFilter] = useState("all");
  const [logActionFilter, setLogActionFilter] = useState("all");
  const [logPage, setLogPage] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);

  // Check for unsaved changes
  const hasUnsavedChanges = useMemo(() => {
    if (!config || !originalConfig) return false;
    return JSON.stringify(config) !== JSON.stringify(originalConfig);
  }, [config, originalConfig]);

  // Show Toast
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch initial config & trust score
  const loadConfig = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/automod/${guildId}`);
      if (!res.ok) throw new Error("Failed to load automod data");
      const data = await res.json();
      setConfig(data.config);
      setOriginalConfig(JSON.parse(JSON.stringify(data.config)));
      setTrustScore(data.trustScore || 0);
      setSecurityLevel(data.securityLevel || "High Risk");
      setProtectionCoverage(data.protectionCoverage || 0);
      setRiskFactors(data.riskFactors || []);
      setStats(data.stats || {});
    } catch (err: any) {
      showToast("Error connecting to Asᴛʀᴀʟ Oᴡʟs backend", "error");
    } finally {
      setLoading(false);
    }
  }, [guildId]);

  // Fetch logs
  const loadLogs = useCallback(async () => {
    try {
      setLogsLoading(true);
      const params = new URLSearchParams({
        page: String(logPage),
        limit: "15",
        search: logSearch,
        module: logModuleFilter,
        actionType: logActionFilter,
      });
      const res = await fetch(`/api/automod/${guildId}/logs?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load logs");
      const data = await res.json();
      setLogs(data.logs || []);
      setTotalLogs(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLogsLoading(false);
    }
  }, [guildId, logPage, logSearch, logModuleFilter, logActionFilter]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  useEffect(() => {
    if (activeTab === "logs") {
      loadLogs();
    }
  }, [activeTab, loadLogs]);

  // Real-time synchronization polling (5s fallback)
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeTab === "logs" && !logsLoading) {
        loadLogs();
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [activeTab, logsLoading, loadLogs]);

  // Update field helper
  const updateConfig = (patch: Partial<AutomodConfigData>) => {
    setConfig((prev) => (prev ? { ...prev, ...patch } : null));
  };

  // Save changes to backend
  const handleSave = async () => {
    if (!config || saving) return;
    try {
      setSaving(true);
      const res = await fetch(`/api/automod/${guildId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setConfig(data.config);
      setOriginalConfig(JSON.parse(JSON.stringify(data.config)));
      setTrustScore(data.trustScore);
      setSecurityLevel(data.securityLevel);
      setProtectionCoverage(data.protectionCoverage);
      showToast("Changes saved & synchronized with Asᴛʀᴀʟ Oᴡʟs bot!", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to save configuration", "error");
    } finally {
      setSaving(false);
    }
  };

  // Reset to original
  const handleResetCurrent = () => {
    if (originalConfig) {
      setConfig(JSON.parse(JSON.stringify(originalConfig)));
      showToast("Discarded unsaved frontend changes.", "info");
    }
  };

  // Reset to default presets (destructive)
  const handleResetToDefault = async () => {
    try {
      setSaving(true);
      const res = await fetch(`/api/automod/${guildId}/reset`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setConfig(data.config);
      setOriginalConfig(JSON.parse(JSON.stringify(data.config)));
      setShowResetConfirm(false);
      showToast("Reset to recommended Asᴛʀᴀʟ Oᴡʟs security baseline.", "success");
      loadConfig();
    } catch (err: any) {
      showToast(err.message || "Reset failed", "error");
    } finally {
      setSaving(false);
    }
  };

  // Export JSON
  const handleExport = () => {
    window.open(`/api/automod/${guildId}/export`, "_blank");
    showToast("Automod configuration exported as JSON.", "info");
  };

  // Parsed Domain Rules
  const domainRulesList: DomainRuleItem[] = useMemo(() => {
    if (!config?.domainRules) return [];
    try {
      return JSON.parse(config.domainRules);
    } catch {
      return [];
    }
  }, [config?.domainRules]);

  // Add Domain Rule
  const handleAddDomainRule = () => {
    if (!newDomain.trim() || !config) return;
    const cleanDomain = newDomain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    const updated = [
      ...domainRulesList.filter((d) => d.domain !== cleanDomain),
      {
        id: Math.random().toString(36).substring(2, 9),
        domain: cleanDomain,
        rule: newDomainRule,
        reason: newDomainReason.trim() || (newDomainRule === "allow" ? "Whitelisted domain" : "Blocked domain"),
        addedAt: new Date().toISOString(),
      },
    ];
    updateConfig({ domainRules: JSON.stringify(updated) });
    setNewDomain("");
    setNewDomainReason("");
    showToast(`Domain ${cleanDomain} added to ${newDomainRule} rules.`, "success");
  };

  // Remove Domain Rule
  const handleRemoveDomainRule = (id: string) => {
    if (!config) return;
    const updated = domainRulesList.filter((d) => d.id !== id);
    updateConfig({ domainRules: JSON.stringify(updated) });
  };

  // Bad words array
  const badWordsList: string[] = useMemo(() => {
    if (!config?.badWordList) return [];
    try {
      return JSON.parse(config.badWordList);
    } catch {
      return [];
    }
  }, [config?.badWordList]);

  const handleAddBadWord = () => {
    if (!newWordInput.trim() || !config) return;
    const wordsToAdd = newWordInput.split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
    const updated = Array.from(new Set([...badWordsList, ...wordsToAdd]));
    updateConfig({ badWordList: JSON.stringify(updated) });
    setNewWordInput("");
  };

  const handleRemoveBadWord = (word: string) => {
    if (!config) return;
    const updated = badWordsList.filter((w) => w !== word);
    updateConfig({ badWordList: JSON.stringify(updated) });
  };

  // Active module count
  const activeModulesCount = useMemo(() => {
    if (!config || !config.enabled) return 0;
    let count = 0;
    if (config.antiSpamEnabled) count++;
    if (config.antiEmojiSpamEnabled) count++;
    if (config.antiMassMentionEnabled) count++;
    if (config.antiInviteSpamEnabled) count++;
    if (config.badWordsEnabled) count++;
    if (config.capsFilterEnabled) count++;
    if (config.duplicateMsgEnabled) count++;
    if (config.repeatedCharsEnabled) count++;
    if (config.nsfwFilterEnabled) count++;
    return count;
  }, [config]);

  // 9 Modules Definition
  const protectionModules = [
    {
      id: "antiSpam",
      name: "Anti Spam",
      desc: "Detects and neutralizes rapid message flooding & chat disruptions.",
      icon: MessageSquare,
      color: "text-blue-bright",
      enabledKey: "antiSpamEnabled" as const,
      punishmentKey: "antiSpamPunishment" as const,
      stats: stats.spamBlocked ?? 0,
      statLabel: "Spam Events Blocked",
    },
    {
      id: "antiEmojiSpam",
      name: "Anti Emoji Spam",
      desc: "Limits excessive emoji clutter and mass custom reaction floods.",
      icon: Sparkles,
      color: "text-cyan-accent",
      enabledKey: "antiEmojiSpamEnabled" as const,
      punishmentKey: "antiEmojiPunishment" as const,
      stats: config?.maxEmojis ? `Max ${config.maxEmojis}` : "Limit 8",
      statLabel: "Emoji Threshold",
    },
    {
      id: "antiMassMention",
      name: "Anti Mass Mention",
      desc: "Stops malicious users from mass tagging @everyone, @here or roles.",
      icon: AlertOctagon,
      color: "text-purple-neon",
      enabledKey: "antiMassMentionEnabled" as const,
      punishmentKey: "antiMassMentionPunishment" as const,
      stats: stats.massMentionsBlocked ?? 0,
      statLabel: "Mass Mentions Stopped",
    },
    {
      id: "antiInviteSpam",
      name: "Anti Invite Spam",
      desc: "Blocks unauthorized Discord server advertisements and invite links.",
      icon: ExternalLink,
      color: "text-orange-warn",
      enabledKey: "antiInviteSpamEnabled" as const,
      punishmentKey: "antiInvitePunishment" as const,
      stats: stats.invitesBlocked ?? 0,
      statLabel: "Invites Blocked",
    },
    {
      id: "badWords",
      name: "Bad Words Filter",
      desc: "Scans messages in real-time against custom blacklisted words & slurs.",
      icon: Ban,
      color: "text-red-danger",
      enabledKey: "badWordsEnabled" as const,
      punishmentKey: "badWordsPunishment" as const,
      stats: badWordsList.length,
      statLabel: "Filtered Words",
    },
    {
      id: "capsFilter",
      name: "Caps Filter",
      desc: "Restricts shouting and messages with excessive uppercase letters.",
      icon: FileText,
      color: "text-yellow-400",
      enabledKey: "capsFilterEnabled" as const,
      punishmentKey: "capsFilterPunishment" as const,
      stats: config?.capsPercent ? `${config.capsPercent}%` : "70%",
      statLabel: "Caps Limit",
    },
    {
      id: "duplicateMsg",
      name: "Duplicate Message Detection",
      desc: "Prevents repeating the exact same message across multiple channels.",
      icon: CopyIcon,
      color: "text-indigo-400",
      enabledKey: "duplicateMsgEnabled" as const,
      punishmentKey: "duplicateMsgPunishment" as const,
      stats: config?.duplicateLookbackSecs ? `${config.duplicateLookbackSecs}s` : "30s",
      statLabel: "Lookback Window",
    },
    {
      id: "repeatedChars",
      name: "Repeated Characters Filter",
      desc: "Filters stretched text like 'heeeeeeey' or 'noooooo' spam.",
      icon: Sliders,
      color: "text-emerald-400",
      enabledKey: "repeatedCharsEnabled" as const,
      punishmentKey: "repeatedCharsPunishment" as const,
      stats: config?.maxRepeatedChars ? `Max ${config.maxRepeatedChars}` : "6 chars",
      statLabel: "Max Repeat",
    },
    {
      id: "nsfwFilter",
      name: "NSFW Filter",
      desc: "Blocks inappropriate sexual content and explicit images in text channels.",
      icon: Eye,
      color: "text-rose-500",
      enabledKey: "nsfwFilterEnabled" as const,
      punishmentKey: "nsfwFilterPunishment" as const,
      stats: stats.nsfwFiltered ?? 0,
      statLabel: "NSFW Blocked",
    },
  ];

  if (loading || !config) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-4 text-silver-muted animate-fade-in">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-blue-cosmic/30 border border-blue-cosmic/50 flex items-center justify-center shadow-glow-blue animate-pulse">
            <Zap className="w-8 h-8 text-cyan-accent animate-bounce" />
          </div>
        </div>
        <div className="text-center">
          <h3 className="text-white font-bold text-lg">Connecting to Asᴛʀᴀʟ Oᴡʟs Automod Engine</h3>
          <p className="text-xs text-silver-muted mt-1">Retrieving live server security configurations and real-time database state...</p>
        </div>
      </div>
    );
  }

  const isMasterEnabled = config.enabled;

  return (
    <div className="p-6 md:p-8 space-y-6 pb-28 max-w-7xl mx-auto animate-fade-in text-white">
      {/* Toast notification banner */}
      {toast && (
        <div className={cn(
          "fixed top-5 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-xl border shadow-2xl backdrop-blur-lg animate-slide-in text-sm font-medium",
          toast.type === "success" && "bg-green-950/90 border-green-500/50 text-green-300 shadow-glow-green/20",
          toast.type === "error" && "bg-red-950/90 border-red-500/50 text-red-300 shadow-glow-red/20",
          toast.type === "info" && "bg-navy-panel/90 border-blue-bright/50 text-blue-200 shadow-glow-blue/20"
        )}>
          {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />}
          {toast.type === "error" && <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />}
          {toast.type === "info" && <HelpCircle className="w-5 h-5 text-cyan-400 shrink-0" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header & Master Engine Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-navy-border/60 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-cosmic to-purple-deep flex items-center justify-center shadow-glow-blue">
              <Zap className="w-6 h-6 text-cyan-accent" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">Automod Control Center</h1>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-cosmic/40 border border-blue-glow/30 text-blue-glow">
                  Production Engine
                </span>
              </div>
              <p className="text-xs md:text-sm text-silver-muted">
                Official real-time automated moderation and security system for <strong className="text-white">Asᴛʀᴀʟ Oᴡʟs</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Master Engine State Capsule */}
        <div className={cn(
          "flex items-center justify-between lg:justify-end gap-5 px-5 py-3 rounded-2xl border transition-all duration-300 backdrop-blur-md shadow-card",
          isMasterEnabled
            ? "bg-gradient-to-r from-emerald-950/40 via-navy-panel to-space-dark border-emerald-500/40 shadow-glow-green/10"
            : "bg-gradient-to-r from-red-950/40 via-navy-panel to-space-dark border-red-500/40 shadow-glow-red/10"
        )}>
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-3 h-3 rounded-full animate-ping shrink-0",
              isMasterEnabled ? "bg-emerald-400" : "bg-red-500"
            )} />
            <div>
              <div className="text-[11px] uppercase tracking-wider font-bold text-silver-muted">
                Master Automod Engine
              </div>
              <div className="text-sm font-black flex items-center gap-2">
                <span className={isMasterEnabled ? "text-emerald-400" : "text-red-400"}>
                  {isMasterEnabled ? "ACTIVE & PROTECTING" : "INACTIVE / DISABLED"}
                </span>
                <span className="text-xs text-silver-muted font-normal">
                  ({activeModulesCount}/9 Modules)
                </span>
              </div>
            </div>
          </div>

          <label className="toggle-track shrink-0 cursor-pointer">
            <input
              type="checkbox"
              checked={isMasterEnabled}
              onChange={(e) => updateConfig({ enabled: e.target.checked })}
            />
            <span className="toggle-slider" />
          </label>
        </div>
      </div>

      {/* Inactive Warning Alert Banner */}
      {!isMasterEnabled && (
        <div className="bg-red-950/30 border border-red-500/40 rounded-2xl p-4 md:p-5 flex items-start gap-4 animate-fade-in shadow-glow-red/10">
          <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm md:text-base font-bold text-red-300">Automod Protection is Currently Deactivated</h4>
            <p className="text-xs md:text-sm text-red-200/80 mt-0.5 leading-relaxed">
              When the Master Engine is switched off, all 9 protection modules, content filters, and invite link checks are bypassed. Turn on the master engine switch above to immediately enforce server security.
            </p>
          </div>
          <button
            onClick={() => updateConfig({ enabled: true })}
            className="btn-primary text-xs px-4 py-2 bg-emerald-600 hover:bg-emerald-500 border-none shrink-0"
          >
            Enable Engine Now
          </button>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-navy-border pb-1 custom-scrollbar">
        {[
          { id: "overview", label: "Overview & Trust", icon: Shield },
          { id: "modules", label: "Protection Modules (9)", icon: Zap },
          { id: "spam", label: "Spam Settings", icon: MessageSquare },
          { id: "links", label: "Link Management", icon: Link2 },
          { id: "filters", label: "Content Filters", icon: Filter },
          { id: "moderation", label: "Moderation Actions", icon: GavelIcon },
          { id: "logs", label: `Activity Logs (${stats.recent24hLogs ?? 0})`, icon: Activity },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all whitespace-nowrap",
                isActive
                  ? "bg-gradient-to-r from-blue-cosmic via-purple-deep/70 to-blue-cosmic text-white border border-cyan-accent/40 shadow-glow-blue"
                  : "text-silver-muted hover:text-white hover:bg-navy-panel/60 border border-transparent"
              )}
            >
              <tab.icon className={cn("w-4 h-4", isActive ? "text-cyan-accent" : "text-silver-muted")} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & SERVER TRUST SCORE */}
      {activeTab === "overview" && (
        <div className="space-y-6 animate-fade-in">
          {/* Trust Score & Metrics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Server Trust Score Card */}
            <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-silver-muted uppercase tracking-wider">Server Trust Score</h3>
                  <div className="text-xs text-silver-muted mt-0.5">Calculated dynamically from real backend metrics</div>
                </div>
                <span className={cn(
                  "text-xs font-black uppercase px-2.5 py-1 rounded-full border",
                  securityLevel === "Fully Secured" && "bg-emerald-500/15 border-emerald-500/40 text-emerald-400",
                  securityLevel === "Protected" && "bg-blue-500/15 border-blue-500/40 text-blue-300",
                  securityLevel === "Moderate" && "bg-orange-500/15 border-orange-500/40 text-orange-300",
                  securityLevel === "High Risk" && "bg-red-500/15 border-red-500/40 text-red-400"
                )}>
                  {securityLevel}
                </span>
              </div>

              {/* Score Circular Visual */}
              <div className="my-6 flex items-center justify-center gap-6">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="#1a2540" strokeWidth="10" />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke={
                        trustScore >= 91 ? "#10b981" :
                        trustScore >= 71 ? "#3b82f6" :
                        trustScore >= 40 ? "#f59e0b" : "#ef4444"
                      }
                      strokeWidth="10"
                      strokeDasharray={`${(trustScore / 100) * 314} 314`}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dasharray 1s ease" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-white">{trustScore}</span>
                    <span className="text-[10px] text-silver-muted font-bold uppercase tracking-wider">/ 100</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs text-silver-muted">
                    Protection Coverage: <strong className="text-white">{protectionCoverage}%</strong>
                  </div>
                  <div className="w-32 bg-navy-deep h-2 rounded-full overflow-hidden border border-navy-border">
                    <div
                      className="bg-gradient-to-r from-blue-bright to-cyan-accent h-full transition-all duration-500"
                      style={{ width: `${protectionCoverage}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-silver-muted">
                    {activeModulesCount} of 9 Protections Active
                  </div>
                </div>
              </div>

              {/* Risk Indicators */}
              <div className="border-t border-navy-border/60 pt-3">
                <div className="text-[11px] font-bold text-silver-muted uppercase mb-1.5">Security Factors:</div>
                {riskFactors.length === 0 ? (
                  <div className="text-xs text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" /> Optimal security configuration active
                  </div>
                ) : (
                  <div className="space-y-1">
                    {riskFactors.map((rf, idx) => (
                      <div key={idx} className="text-xs text-orange-warn flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{rf}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Metrics Cards */}
            <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: "Active Protections", val: `${activeModulesCount} / 9`, icon: ShieldCheck, color: "text-cyan-accent", desc: "Modules currently active" },
                { label: "Recent Violations", val: stats.recent24hLogs ?? 0, icon: AlertOctagon, color: "text-orange-warn", desc: "Actions triggered in 24h" },
                { label: "Spam Events Blocked", val: stats.spamBlocked ?? 0, icon: MessageSquare, color: "text-blue-bright", desc: "Rate limit violations" },
                { label: "Invites Blocked", val: stats.invitesBlocked ?? 0, icon: ExternalLink, color: "text-purple-neon", desc: "Discord server ad links" },
                { label: "Filtered Bad Words", val: stats.badWordsFiltered ?? 0, icon: Ban, color: "text-red-danger", desc: "Slurs & prohibited words" },
                { label: "Total Interventions", val: stats.totalLogs ?? 0, icon: Activity, color: "text-emerald-400", desc: "All-time automod actions" },
              ].map((m, i) => (
                <div key={i} className="glass-card p-4.5 flex flex-col justify-between group hover:border-blue-cosmic/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-silver-muted">{m.label}</span>
                    <m.icon className={cn("w-4 h-4", m.color)} />
                  </div>
                  <div>
                    <div className="text-2xl font-black text-white tracking-tight">{m.val}</div>
                    <div className="text-[10px] text-silver-muted mt-0.5 truncate">{m.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 9 Protection Modules Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">9 Automod Protection Engines</h2>
                <p className="text-xs text-silver-muted">Each module operates autonomously with dedicated punishments and thresholds.</p>
              </div>
              <button
                onClick={() => setActiveTab("modules")}
                className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1"
              >
                View Detailed Settings <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {protectionModules.map((mod) => {
                const isEnabled = Boolean(config[mod.enabledKey]);
                const punishment = config[mod.punishmentKey];

                return (
                  <div
                    key={mod.id}
                    className={cn(
                      "glass-card p-5 flex flex-col justify-between transition-all duration-200 border",
                      isEnabled && isMasterEnabled
                        ? "border-blue-cosmic/60 hover:border-cyan-accent/50 shadow-sm"
                        : "border-navy-border/60 opacity-70 hover:opacity-100"
                    )}
                  >
                    <div>
                      {/* Top bar */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center bg-navy-card border border-navy-border", mod.color)}>
                            <mod.icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm leading-tight">{mod.name}</h4>
                            <span className={cn(
                              "text-[10px] font-bold uppercase",
                              isEnabled && isMasterEnabled ? "text-emerald-400" : "text-silver-muted"
                            )}>
                              {isEnabled && isMasterEnabled ? "● Active" : "○ Disabled"}
                            </span>
                          </div>
                        </div>

                        {/* Toggle switch */}
                        <label className="toggle-track cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isEnabled}
                            onChange={(e) => updateConfig({ [mod.enabledKey]: e.target.checked } as any)}
                          />
                          <span className="toggle-slider" />
                        </label>
                      </div>

                      <p className="text-xs text-silver-muted leading-relaxed line-clamp-2 mb-4">
                        {mod.desc}
                      </p>
                    </div>

                    {/* Controls Footer */}
                    <div className="border-t border-navy-border/50 pt-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-silver-muted font-medium">Punishment:</span>
                        <select
                          value={punishment}
                          onChange={(e) => updateConfig({ [mod.punishmentKey]: e.target.value } as any)}
                          disabled={!isEnabled || !isMasterEnabled}
                          className="cosmic-input text-xs py-1 px-2.5 w-32 bg-navy-deep font-semibold"
                          style={{ appearance: "none" }}
                        >
                          {PUNISHMENT_OPTIONS.map((po) => (
                            <option key={po.value} value={po.value} style={{ background: "#0d1428" }}>
                              {po.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-silver-muted/80 pt-1">
                        <span>{mod.statLabel}: <strong className="text-white">{mod.stats}</strong></span>
                        <button
                          onClick={() => setActiveModalModule(mod.id)}
                          className="text-cyan-accent hover:text-white flex items-center gap-1 font-semibold transition-colors"
                        >
                          <Settings2 className="w-3 h-3" /> Configure
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DETAILED MODULES */}
      {activeTab === "modules" && (
        <div className="space-y-6 animate-fade-in">
          <div className="border-b border-navy-border pb-3">
            <h2 className="text-xl font-black text-white">9 Protection Modules — Full Configuration</h2>
            <p className="text-xs text-silver-muted">Customize detection algorithms, trigger sensitivities, and automated disciplinary actions.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {protectionModules.map((mod) => (
              <div key={mod.id} className="glass-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-navy-card border border-navy-border", mod.color)}>
                      <mod.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base">{mod.name}</h3>
                      <span className={cn(
                        "text-xs font-semibold",
                        config[mod.enabledKey] && isMasterEnabled ? "text-emerald-400" : "text-silver-muted"
                      )}>
                        {config[mod.enabledKey] && isMasterEnabled ? "Enabled & Active" : "Disabled"}
                      </span>
                    </div>
                  </div>
                  <label className="toggle-track">
                    <input
                      type="checkbox"
                      checked={Boolean(config[mod.enabledKey])}
                      onChange={(e) => updateConfig({ [mod.enabledKey]: e.target.checked } as any)}
                    />
                    <span className="toggle-slider" />
                  </label>
                </div>

                <p className="text-xs text-silver-muted">{mod.desc}</p>

                <div className="space-y-3 border-t border-navy-border/60 pt-3">
                  <div>
                    <label className="block text-xs font-semibold text-silver-muted mb-1">Enforced Action</label>
                    <select
                      value={config[mod.punishmentKey]}
                      onChange={(e) => updateConfig({ [mod.punishmentKey]: e.target.value } as any)}
                      className="cosmic-input text-xs"
                      style={{ appearance: "none" }}
                    >
                      {PUNISHMENT_OPTIONS.map((po) => (
                        <option key={po.value} value={po.value} style={{ background: "#0d1428" }}>{po.label}</option>
                      ))}
                    </select>
                  </div>

                  {mod.id === "antiSpam" && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <label className="text-silver-muted block mb-1">Message Limit</label>
                        <input
                          type="number"
                          value={config.spamThreshold}
                          min={2} max={30}
                          onChange={(e) => updateConfig({ spamThreshold: parseInt(e.target.value) || 5 })}
                          className="cosmic-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-silver-muted block mb-1">Window (Sec)</label>
                        <input
                          type="number"
                          value={config.spamWindowSeconds}
                          min={1} max={30}
                          onChange={(e) => updateConfig({ spamWindowSeconds: parseInt(e.target.value) || 5 })}
                          className="cosmic-input text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {mod.id === "antiEmojiSpam" && (
                    <div>
                      <label className="text-xs text-silver-muted block mb-1">Max Emojis per Message</label>
                      <input
                        type="number"
                        value={config.maxEmojis}
                        min={2} max={50}
                        onChange={(e) => updateConfig({ maxEmojis: parseInt(e.target.value) || 8 })}
                        className="cosmic-input text-xs"
                      />
                    </div>
                  )}

                  {mod.id === "antiMassMention" && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <label className="text-silver-muted block mb-1">Max Users</label>
                        <input
                          type="number"
                          value={config.maxUserMentions}
                          min={1} max={30}
                          onChange={(e) => updateConfig({ maxUserMentions: parseInt(e.target.value) || 5 })}
                          className="cosmic-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-silver-muted block mb-1">Max Roles</label>
                        <input
                          type="number"
                          value={config.maxRoleMentions}
                          min={0} max={10}
                          onChange={(e) => updateConfig({ maxRoleMentions: parseInt(e.target.value) || 2 })}
                          className="cosmic-input text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {mod.id === "capsFilter" && (
                    <div>
                      <label className="text-xs text-silver-muted block mb-1">Max Caps Percentage ({config.capsPercent}%)</label>
                      <input
                        type="range"
                        min={30} max={100}
                        value={config.capsPercent}
                        onChange={(e) => updateConfig({ capsPercent: parseInt(e.target.value) || 70 })}
                        className="w-full accent-blue-bright"
                      />
                    </div>
                  )}

                  {mod.id === "repeatedChars" && (
                    <div>
                      <label className="text-xs text-silver-muted block mb-1">Max Repeated Character Count</label>
                      <input
                        type="number"
                        min={2} max={20}
                        value={config.maxRepeatedChars}
                        onChange={(e) => updateConfig({ maxRepeatedChars: parseInt(e.target.value) || 6 })}
                        className="cosmic-input text-xs"
                      />
                    </div>
                  )}

                  {mod.id === "nsfwFilter" && (
                    <div>
                      <label className="text-xs text-silver-muted block mb-1">Detection Sensitivity</label>
                      <select
                        value={config.nsfwSensitivity}
                        onChange={(e) => updateConfig({ nsfwSensitivity: e.target.value as any })}
                        className="cosmic-input text-xs"
                        style={{ appearance: "none" }}
                      >
                        <option value="low" style={{ background: "#0d1428" }}>Low (Strict explicit only)</option>
                        <option value="medium" style={{ background: "#0d1428" }}>Medium (Standard)</option>
                        <option value="high" style={{ background: "#0d1428" }}>High (Aggressive filtering)</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SPAM SETTINGS */}
      {activeTab === "spam" && (
        <div className="space-y-6 animate-fade-in max-w-4xl">
          <div className="border-b border-navy-border pb-3">
            <h2 className="text-xl font-black text-white">Spam & Flooding Parameters</h2>
            <p className="text-xs text-silver-muted">Fine-tune rate limits, duplicate message thresholds, and mass tagging restrictions.</p>
          </div>

          {/* Message Spam */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-navy-border/60 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">Message Rate Limit & Spam</h3>
                <p className="text-xs text-silver-muted">Controls how quickly members can send consecutive messages.</p>
              </div>
              <label className="toggle-track">
                <input
                  type="checkbox"
                  checked={config.antiSpamEnabled}
                  onChange={(e) => updateConfig({ antiSpamEnabled: e.target.checked })}
                />
                <span className="toggle-slider" />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Message Threshold</label>
                <input
                  type="number"
                  min={2} max={30}
                  value={config.spamThreshold}
                  onChange={(e) => updateConfig({ spamThreshold: parseInt(e.target.value) || 5 })}
                  className="cosmic-input text-sm"
                />
                <p className="text-[11px] text-silver-muted mt-1">Number of messages triggering rate limit</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Detection Time Window (Seconds)</label>
                <input
                  type="number"
                  min={1} max={30}
                  value={config.spamWindowSeconds}
                  onChange={(e) => updateConfig({ spamWindowSeconds: parseInt(e.target.value) || 5 })}
                  className="cosmic-input text-sm"
                />
                <p className="text-[11px] text-silver-muted mt-1">Rolling window for message evaluation</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Duplicate Message Threshold</label>
                <input
                  type="number"
                  min={2} max={10}
                  value={config.duplicateThreshold}
                  onChange={(e) => updateConfig({ duplicateThreshold: parseInt(e.target.value) || 3 })}
                  className="cosmic-input text-sm"
                />
                <p className="text-[11px] text-silver-muted mt-1">Consecutive identical messages before action</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Punishment on Trigger</label>
                <select
                  value={config.antiSpamPunishment}
                  onChange={(e) => updateConfig({ antiSpamPunishment: e.target.value as any })}
                  className="cosmic-input text-sm"
                  style={{ appearance: "none" }}
                >
                  {PUNISHMENT_OPTIONS.map((po) => (
                    <option key={po.value} value={po.value} style={{ background: "#0d1428" }}>{po.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Emoji Spam */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-navy-border/60 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">Emoji Flooding</h3>
                <p className="text-xs text-silver-muted">Limits custom and standard emoji spam in single messages.</p>
              </div>
              <label className="toggle-track">
                <input
                  type="checkbox"
                  checked={config.antiEmojiSpamEnabled}
                  onChange={(e) => updateConfig({ antiEmojiSpamEnabled: e.target.checked })}
                />
                <span className="toggle-slider" />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Max Emojis Allowed Per Message</label>
                <input
                  type="number"
                  min={2} max={100}
                  value={config.maxEmojis}
                  onChange={(e) => updateConfig({ maxEmojis: parseInt(e.target.value) || 8 })}
                  className="cosmic-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Emoji Punishment</label>
                <select
                  value={config.antiEmojiPunishment}
                  onChange={(e) => updateConfig({ antiEmojiPunishment: e.target.value as any })}
                  className="cosmic-input text-sm"
                  style={{ appearance: "none" }}
                >
                  {PUNISHMENT_OPTIONS.map((po) => (
                    <option key={po.value} value={po.value} style={{ background: "#0d1428" }}>{po.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Mass Mention */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-navy-border/60 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">Mass Mention Protection</h3>
                <p className="text-xs text-silver-muted">Stops raid pings and unauthorized multi-user mentions.</p>
              </div>
              <label className="toggle-track">
                <input
                  type="checkbox"
                  checked={config.antiMassMentionEnabled}
                  onChange={(e) => updateConfig({ antiMassMentionEnabled: e.target.checked })}
                />
                <span className="toggle-slider" />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Max User Mentions</label>
                <input
                  type="number"
                  min={1} max={30}
                  value={config.maxUserMentions}
                  onChange={(e) => updateConfig({ maxUserMentions: parseInt(e.target.value) || 5 })}
                  className="cosmic-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Max Role Mentions</label>
                <input
                  type="number"
                  min={0} max={10}
                  value={config.maxRoleMentions}
                  onChange={(e) => updateConfig({ maxRoleMentions: parseInt(e.target.value) || 2 })}
                  className="cosmic-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Action</label>
                <select
                  value={config.antiMassMentionPunishment}
                  onChange={(e) => updateConfig({ antiMassMentionPunishment: e.target.value as any })}
                  className="cosmic-input text-sm"
                  style={{ appearance: "none" }}
                >
                  {PUNISHMENT_OPTIONS.map((po) => (
                    <option key={po.value} value={po.value} style={{ background: "#0d1428" }}>{po.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LINK MANAGEMENT */}
      {activeTab === "links" && (
        <div className="space-y-6 animate-fade-in max-w-4xl">
          <div className="border-b border-navy-border pb-3">
            <h2 className="text-xl font-black text-white">Link Protection & Domain Filtering</h2>
            <p className="text-xs text-silver-muted">Manage allowed domains, phishing blocks, and Discord invite restrictions.</p>
          </div>

          {/* Master Link Switches */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="section-title mb-2">Link Scanning Rules</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-navy-deep/60 rounded-xl border border-navy-border">
                <div>
                  <div className="font-semibold text-sm text-white">Global Link Protection</div>
                  <div className="text-xs text-silver-muted">Block all URLs unless explicitly on the Whitelisted Domains list.</div>
                </div>
                <label className="toggle-track">
                  <input
                    type="checkbox"
                    checked={config.filterLinks}
                    onChange={(e) => updateConfig({ filterLinks: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="flex items-center justify-between p-3 bg-navy-deep/60 rounded-xl border border-navy-border">
                <div>
                  <div className="font-semibold text-sm text-white">Block Discord Invites</div>
                  <div className="text-xs text-silver-muted">Automatically delete messages containing discord.gg / discord.com/invite links.</div>
                </div>
                <label className="toggle-track">
                  <input
                    type="checkbox"
                    checked={config.filterInvites}
                    onChange={(e) => updateConfig({ filterInvites: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="flex items-center justify-between p-3 bg-navy-deep/60 rounded-xl border border-navy-border">
                <div>
                  <div className="font-semibold text-sm text-white">Block Suspicious URLs & IP Grabbers</div>
                  <div className="text-xs text-silver-muted">Block known token grabbers, fake Nitro gifts, and scam domains automatically.</div>
                </div>
                <label className="toggle-track">
                  <input
                    type="checkbox"
                    checked={config.blockSuspiciousUrls}
                    onChange={(e) => updateConfig({ blockSuspiciousUrls: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            </div>
          </div>

          {/* Domain Rules Manager */}
          <div className="glass-card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="section-title">Domain Rules Manager</h3>
                <p className="text-xs text-silver-muted">Add explicit domain whitelist or blacklist rules with custom reasons.</p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-silver-muted absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search domains…"
                  value={domainSearch}
                  onChange={(e) => setDomainSearch(e.target.value)}
                  className="cosmic-input text-xs pl-9 w-48"
                />
              </div>
            </div>

            {/* Add Domain Input Box */}
            <div className="bg-navy-deep/70 p-4 rounded-xl border border-navy-border space-y-3">
              <div className="text-xs font-bold text-white">Add New Domain Rule</div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="e.g. spotify.com, grabify.link"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    className="cosmic-input text-xs"
                  />
                </div>
                <div>
                  <select
                    value={newDomainRule}
                    onChange={(e) => setNewDomainRule(e.target.value as any)}
                    className="cosmic-input text-xs"
                    style={{ appearance: "none" }}
                  >
                    <option value="allow" style={{ background: "#0d1428" }}>✓ Allow (Whitelist)</option>
                    <option value="block" style={{ background: "#0d1428" }}>✗ Block (Blacklist)</option>
                  </select>
                </div>
                <div>
                  <button
                    onClick={handleAddDomainRule}
                    disabled={!newDomain.trim()}
                    className="btn-primary text-xs w-full py-2 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Rule
                  </button>
                </div>
              </div>
              <input
                type="text"
                placeholder="Optional reason (e.g. Official server sponsor or Malicious link)"
                value={newDomainReason}
                onChange={(e) => setNewDomainReason(e.target.value)}
                className="cosmic-input text-xs"
              />
            </div>

            {/* Domain Rules Table */}
            <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
              {domainRulesList
                .filter((dr) => dr.domain.toLowerCase().includes(domainSearch.toLowerCase()))
                .map((dr) => (
                  <div key={dr.id} className="flex items-center justify-between p-3 rounded-xl bg-navy-deep/50 border border-navy-border hover:border-blue-cosmic/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "text-[10px] font-extrabold uppercase px-2 py-0.5 rounded",
                        dr.rule === "allow"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-red-500/15 text-red-400 border border-red-500/30"
                      )}>
                        {dr.rule}
                      </span>
                      <div>
                        <div className="font-semibold text-sm text-white font-mono">{dr.domain}</div>
                        <div className="text-[11px] text-silver-muted">{dr.reason}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveDomainRule(dr.id)}
                      className="text-silver-muted hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                      title="Delete Domain Rule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CONTENT FILTERS */}
      {activeTab === "filters" && (
        <div className="space-y-6 animate-fade-in max-w-4xl">
          <div className="border-b border-navy-border pb-3">
            <h2 className="text-xl font-black text-white">Content & Vocabulary Filters</h2>
            <p className="text-xs text-silver-muted">Configure prohibited words, caps thresholds, repeated characters, and NSFW content detection.</p>
          </div>

          {/* Bad Words Card */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-navy-border/60 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">Bad Words & Profanity Filter</h3>
                <p className="text-xs text-silver-muted">Scans for prohibited vocabulary, slurs, and bypass attempts.</p>
              </div>
              <label className="toggle-track">
                <input
                  type="checkbox"
                  checked={config.badWordsEnabled}
                  onChange={(e) => updateConfig({ badWordsEnabled: e.target.checked })}
                />
                <span className="toggle-slider" />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Filter Strictness</label>
                <select
                  value={config.badWordStrictness}
                  onChange={(e) => updateConfig({ badWordStrictness: e.target.value as any })}
                  className="cosmic-input text-sm"
                  style={{ appearance: "none" }}
                >
                  <option value="low" style={{ background: "#0d1428" }}>Low (Exact whole words only)</option>
                  <option value="medium" style={{ background: "#0d1428" }}>Medium (Detects slight leetspeak)</option>
                  <option value="high" style={{ background: "#0d1428" }}>High (Aggressive substring matching)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Violation Punishment</label>
                <select
                  value={config.badWordsPunishment}
                  onChange={(e) => updateConfig({ badWordsPunishment: e.target.value as any })}
                  className="cosmic-input text-sm"
                  style={{ appearance: "none" }}
                >
                  {PUNISHMENT_OPTIONS.map((po) => (
                    <option key={po.value} value={po.value} style={{ background: "#0d1428" }}>{po.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Word List Tag Editor */}
            <div>
              <label className="block text-xs font-semibold text-silver-muted mb-1.5">Add Prohibited Words (comma-separated)</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="e.g. scam, free nitro, badphrase"
                  value={newWordInput}
                  onChange={(e) => setNewWordInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleAddBadWord(); }}
                  className="cosmic-input text-xs flex-1"
                />
                <button
                  onClick={handleAddBadWord}
                  disabled={!newWordInput.trim()}
                  className="btn-primary text-xs px-4 py-2"
                >
                  Add Words
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-2 bg-navy-deep/50 rounded-xl border border-navy-border">
                {badWordsList.map((word) => (
                  <span
                    key={word}
                    className="inline-flex items-center gap-1.5 bg-red-950/40 border border-red-500/30 text-red-300 px-2.5 py-1 rounded-lg text-xs font-mono"
                  >
                    <span>{word}</span>
                    <button
                      onClick={() => handleRemoveBadWord(word)}
                      className="text-red-400 hover:text-red-200"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Caps & Repeated Chars Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-white text-sm">Excessive Caps Filter</h4>
                <label className="toggle-track">
                  <input
                    type="checkbox"
                    checked={config.capsFilterEnabled}
                    onChange={(e) => updateConfig({ capsFilterEnabled: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-silver-muted block mb-1">Max Caps Threshold: {config.capsPercent}%</label>
                  <input
                    type="range"
                    min={40} max={100}
                    value={config.capsPercent}
                    onChange={(e) => updateConfig({ capsPercent: parseInt(e.target.value) || 70 })}
                    className="w-full accent-blue-bright"
                  />
                </div>
                <div>
                  <label className="text-xs text-silver-muted block mb-1">Min Message Length</label>
                  <input
                    type="number"
                    min={3} max={50}
                    value={config.minCapsLength}
                    onChange={(e) => updateConfig({ minCapsLength: parseInt(e.target.value) || 10 })}
                    className="cosmic-input text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-white text-sm">Repeated Characters</h4>
                <label className="toggle-track">
                  <input
                    type="checkbox"
                    checked={config.repeatedCharsEnabled}
                    onChange={(e) => updateConfig({ repeatedCharsEnabled: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-silver-muted block mb-1">Max Repeated Characters (e.g. aaaaaa)</label>
                  <input
                    type="number"
                    min={3} max={20}
                    value={config.maxRepeatedChars}
                    onChange={(e) => updateConfig({ maxRepeatedChars: parseInt(e.target.value) || 6 })}
                    className="cosmic-input text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-silver-muted block mb-1">Punishment</label>
                  <select
                    value={config.repeatedCharsPunishment}
                    onChange={(e) => updateConfig({ repeatedCharsPunishment: e.target.value as any })}
                    className="cosmic-input text-xs"
                    style={{ appearance: "none" }}
                  >
                    {PUNISHMENT_OPTIONS.map((po) => (
                      <option key={po.value} value={po.value} style={{ background: "#0d1428" }}>{po.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: MODERATION ACTIONS */}
      {activeTab === "moderation" && (
        <div className="space-y-6 animate-fade-in max-w-4xl">
          <div className="border-b border-navy-border pb-3">
            <h2 className="text-xl font-black text-white">Automod Execution & Moderation System</h2>
            <p className="text-xs text-silver-muted">Configure default timeout durations, warning ladders, and automated disciplinary actions.</p>
          </div>

          <div className="glass-card p-6 space-y-5">
            <h3 className="section-title">Automated Action Settings</h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-navy-deep/60 rounded-xl border border-navy-border">
                <div>
                  <div className="font-semibold text-sm text-white">Delete Offending Message</div>
                  <div className="text-xs text-silver-muted">Automatically remove the message that triggered the automod filter.</div>
                </div>
                <label className="toggle-track">
                  <input
                    type="checkbox"
                    checked={config.deleteOffendingMsg}
                    onChange={(e) => updateConfig({ deleteOffendingMsg: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="flex items-center justify-between p-3 bg-navy-deep/60 rounded-xl border border-navy-border">
                <div>
                  <div className="font-semibold text-sm text-white">Warn User Before Escalating</div>
                  <div className="text-xs text-silver-muted">Issue warning notices before enforcing timeouts or kicks.</div>
                </div>
                <label className="toggle-track">
                  <input
                    type="checkbox"
                    checked={config.warnBeforeAction}
                    onChange={(e) => updateConfig({ warnBeforeAction: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-silver-muted mb-1">Warnings Threshold Before Timeout</label>
                  <input
                    type="number"
                    min={1} max={10}
                    value={config.warnThreshold}
                    onChange={(e) => updateConfig({ warnThreshold: parseInt(e.target.value) || 3 })}
                    className="cosmic-input text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-silver-muted mb-1">Default Timeout Duration (Minutes)</label>
                  <input
                    type="number"
                    min={1} max={10080}
                    value={config.timeoutDuration}
                    onChange={(e) => updateConfig({ timeoutDuration: parseInt(e.target.value) || 10 })}
                    className="cosmic-input text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-silver-muted mb-1">Dedicated Automod Log Channel ID</label>
                <input
                  type="text"
                  placeholder="e.g. 112233445566778899"
                  value={config.logChannelId || ""}
                  onChange={(e) => updateConfig({ logChannelId: e.target.value || null })}
                  className="cosmic-input text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: ACTIVITY LOGS */}
      {activeTab === "logs" && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-navy-border pb-3">
            <div>
              <h2 className="text-xl font-black text-white">Real-Time Moderation Activity Logs</h2>
              <p className="text-xs text-silver-muted">Live feed of all automod actions, blocked spam events, and disciplinary measures.</p>
            </div>
            <button
              onClick={loadLogs}
              disabled={logsLoading}
              className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", logsLoading && "animate-spin")} />
              Refresh Logs
            </button>
          </div>

          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-silver-muted absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search user, ID, reason, snippet…"
                value={logSearch}
                onChange={(e) => { setLogSearch(e.target.value); setLogPage(1); }}
                className="cosmic-input text-xs pl-9"
              />
            </div>

            <div>
              <select
                value={logModuleFilter}
                onChange={(e) => { setLogModuleFilter(e.target.value); setLogPage(1); }}
                className="cosmic-input text-xs"
                style={{ appearance: "none" }}
              >
                <option value="all" style={{ background: "#0d1428" }}>All Modules</option>
                <option value="anti_spam" style={{ background: "#0d1428" }}>Anti Spam</option>
                <option value="link_filter" style={{ background: "#0d1428" }}>Link / Invites</option>
                <option value="bad_words" style={{ background: "#0d1428" }}>Bad Words</option>
                <option value="caps_filter" style={{ background: "#0d1428" }}>Caps Filter</option>
                <option value="nsfw_filter" style={{ background: "#0d1428" }}>NSFW Filter</option>
              </select>
            </div>

            <div>
              <select
                value={logActionFilter}
                onChange={(e) => { setLogActionFilter(e.target.value); setLogPage(1); }}
                className="cosmic-input text-xs"
                style={{ appearance: "none" }}
              >
                <option value="all" style={{ background: "#0d1428" }}>All Action Types</option>
                <option value="SPAM_DETECTED" style={{ background: "#0d1428" }}>Spam Detected</option>
                <option value="LINK_BLOCKED" style={{ background: "#0d1428" }}>Link Blocked</option>
                <option value="BAD_WORD_FILTERED" style={{ background: "#0d1428" }}>Bad Word Filtered</option>
                <option value="USER_TIMED_OUT" style={{ background: "#0d1428" }}>User Timed Out</option>
                <option value="USER_WARNED" style={{ background: "#0d1428" }}>User Warned</option>
              </select>
            </div>
          </div>

          {/* Logs Table */}
          <div className="glass-card overflow-hidden">
            {logsLoading ? (
              <div className="flex items-center justify-center py-20 gap-3 text-silver-muted">
                <Loader2 className="w-6 h-6 animate-spin text-cyan-accent" /> Loading moderation logs…
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-20 text-silver-muted">
                <Activity className="w-10 h-10 mx-auto mb-3 opacity-30 text-blue-bright" />
                <p className="font-semibold text-white">No moderation events match the current filter.</p>
                <p className="text-xs text-silver-muted mt-1">Actions triggered by the Asᴛʀᴀʟ Oᴡʟs bot will stream into this database view in real-time.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-navy-border text-silver-muted text-left text-xs uppercase tracking-wider bg-navy-deep/80">
                      <th className="px-4 py-3 font-semibold">Timestamp</th>
                      <th className="px-4 py-3 font-semibold">Target User</th>
                      <th className="px-4 py-3 font-semibold">Triggered Module</th>
                      <th className="px-4 py-3 font-semibold">Punishment</th>
                      <th className="px-4 py-3 font-semibold">Violation Reason</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-border/40">
                    {logs.map((l) => (
                      <tr key={l.id} className="hover:bg-navy-card/50 transition-colors">
                        <td className="px-4 py-3 text-silver-muted font-mono text-xs whitespace-nowrap">
                          {new Date(l.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                          <div className="text-[10px] text-silver-muted/60">{new Date(l.createdAt).toLocaleDateString()}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">{l.username}</div>
                          <div className="text-[11px] text-silver-muted font-mono">{l.userId}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-cosmic/30 text-cyan-accent border border-cyan-accent/30 capitalize">
                            {l.module.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "text-xs font-extrabold uppercase px-2 py-0.5 rounded",
                            l.punishment === "ban" && "bg-red-500/20 text-red-400 border border-red-500/30",
                            l.punishment === "kick" && "bg-orange-500/20 text-orange-400 border border-orange-500/30",
                            l.punishment === "timeout" && "bg-blue-500/20 text-blue-300 border border-blue-500/30",
                            l.punishment === "warn" && "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30",
                            l.punishment === "delete" && "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                          )}>
                            {l.punishment}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-silver-light max-w-sm">
                          <div className="text-xs font-medium text-white">{l.reason}</div>
                          {l.contentSnippet && (
                            <div className="text-[11px] text-silver-muted/80 font-mono truncate mt-0.5 bg-space-dark/40 px-2 py-0.5 rounded">
                              "{l.contentSnippet}"
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Enforced
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PERSISTENT STICKY BOTTOM ACTION BAR */}
      <div className="fixed bottom-9 left-0 right-0 z-40 bg-space-dark/95 border-t border-navy-border backdrop-blur-xl px-6 py-3.5 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {hasUnsavedChanges ? (
              <div className="flex items-center gap-2 text-orange-warn text-xs font-bold animate-pulse">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>You have unsaved configuration modifications</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>All Automod settings are synchronized with Asᴛʀᴀʟ Oᴡʟs</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <button
              onClick={handleExport}
              className="btn-ghost text-xs px-3.5 py-2 flex items-center gap-1.5 hover:text-cyan-accent"
              title="Export complete configuration as JSON"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>

            <button
              onClick={handleResetCurrent}
              disabled={!hasUnsavedChanges || saving}
              className="btn-ghost text-xs px-3.5 py-2 flex items-center gap-1.5 disabled:opacity-30"
              title="Discard changes and restore loaded state"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Discard
            </button>

            <button
              onClick={() => setShowResetConfirm(true)}
              className="btn-ghost text-xs px-3.5 py-2 flex items-center gap-1.5 text-red-400 hover:bg-red-950/40 hover:border-red-500/40"
              title="Reset all settings to recommended baseline"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset Default
            </button>

            <button
              onClick={handleSave}
              disabled={saving || !hasUnsavedChanges}
              className={cn(
                "btn-primary text-xs px-6 py-2 flex items-center gap-2 shadow-glow-blue",
                (!hasUnsavedChanges && !saving) && "opacity-50 cursor-not-allowed"
              )}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <SaveIcon className="w-4 h-4" />}
              {saving ? "Synchronizing…" : "Save Changes"}
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Reset Default */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="glass-card p-6 max-w-md w-full border-red-500/40 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Reset Automod Configuration?</h3>
            </div>
            <p className="text-xs text-silver-muted leading-relaxed">
              This will overwrite all current spam limits, custom bad word lists, domain rules, and action settings with the recommended default Asᴛʀᴀʟ Oᴡʟs security baseline.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="btn-ghost text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                onClick={handleResetToDefault}
                className="btn-danger text-xs px-4 py-2"
              >
                Yes, Reset to Default
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Subcomponent icons
function CopyIcon(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function GavelIcon(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m14 13-7.5 7.5c-.8.8-2 .8-2.8 0l-1.4-1.4c-.8-.8-.8-2 0-2.8L9.8 8.8" />
      <path d="m16 16 6-6" />
      <path d="m8 8 6-6" />
      <path d="m9 7 8 8" />
      <path d="m21 11-8-8" />
    </svg>
  );
}

function SaveIcon(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
      <path d="M7 3v4a1 1 0 0 0 1 1h7" />
    </svg>
  );
}
