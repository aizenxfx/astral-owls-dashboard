"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Gift, Plus, Trash2, StopCircle, Loader2, Trophy } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";
import { cn } from "@/lib/utils";

interface Giveaway {
  id: string; channelId: string; prize: string; winnersCount: number;
  requiredRoleId: string | null; hostedBy: string; endsAt: string;
  ended: boolean; winnerIds: string;
}

export default function GiveawayPage() {
  const { guildId } = useParams() as { guildId: string };
  const [active, setActive] = useState<Giveaway[]>([]);
  const [history, setHistory] = useState<Giveaway[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    channelId: "", prize: "", winnersCount: 1,
    requiredRoleId: "", durationMs: String(24 * 60 * 60 * 1000),
  });
  const [tab, setTab] = useState<"active" | "history">("active");

  const load = async () => {
    const [a, h] = await Promise.all([
      fetch(`/api/giveaway/${guildId}?ended=false`).then((r) => r.json()),
      fetch(`/api/giveaway/${guildId}?ended=true`).then((r) => r.json()),
    ]);
    setActive(Array.isArray(a) ? a : []);
    setHistory(Array.isArray(h) ? h : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [guildId]);

  const create = async () => {
    if (!form.channelId || !form.prize) return;
    setCreating(true);
    await fetch(`/api/giveaway/${guildId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ channelId: "", prize: "", winnersCount: 1, requiredRoleId: "", durationMs: String(24 * 60 * 60 * 1000) });
    await load();
    setCreating(false);
  };

  const endGiveaway = async (id: string) => {
    await fetch(`/api/giveaway/${guildId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ giveawayId: id, action: "end" }),
    });
    await load();
  };

  const DURATION_OPTIONS = [
    { label: "1 Hour", value: String(60 * 60 * 1000) },
    { label: "6 Hours", value: String(6 * 60 * 60 * 1000) },
    { label: "12 Hours", value: String(12 * 60 * 60 * 1000) },
    { label: "1 Day", value: String(24 * 60 * 60 * 1000) },
    { label: "3 Days", value: String(3 * 24 * 60 * 60 * 1000) },
    { label: "7 Days", value: String(7 * 24 * 60 * 60 * 1000) },
  ];

  return (
    <ModulePage
      title="Giveaway"
      description="Create and manage server giveaways with role requirements."
      icon={Gift}
      iconColor="text-orange-warn"
      loading={loading}
    >
      {/* Create form */}
      <div className="glass-card p-6">
        <h3 className="section-title mb-5">
          <Plus className="w-4 h-4 text-green-success" /> Create Giveaway
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-white mb-1">Channel ID</label>
            <input value={form.channelId} onChange={(e) => setForm({ ...form, channelId: e.target.value })}
              placeholder="Discord channel ID" className="cosmic-input" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-white mb-1">Prize</label>
            <input value={form.prize} onChange={(e) => setForm({ ...form, prize: e.target.value })}
              placeholder="e.g. Nitro, Discord Gift Card…" className="cosmic-input" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-white mb-1">Winners</label>
            <input type="number" value={form.winnersCount} min={1} max={20}
              onChange={(e) => setForm({ ...form, winnersCount: parseInt(e.target.value) || 1 })}
              className="cosmic-input" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-white mb-1">Duration</label>
            <select value={form.durationMs}
              onChange={(e) => setForm({ ...form, durationMs: e.target.value })}
              className="cosmic-input" style={{ appearance: "none" }}>
              {DURATION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value} style={{ background: "#0d1428" }}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-white mb-1">Required Role ID (optional)</label>
            <input value={form.requiredRoleId}
              onChange={(e) => setForm({ ...form, requiredRoleId: e.target.value })}
              placeholder="Leave empty for no requirement" className="cosmic-input" />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button onClick={create} disabled={creating || !form.channelId || !form.prize}
            className="btn-primary flex items-center gap-2 px-6 py-2.5">
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gift className="w-4 h-4" />}
            {creating ? "Creating…" : "Start Giveaway"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(["active", "history"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn("px-4 py-2 rounded-xl text-sm font-semibold transition-all", {
              "bg-blue-cosmic text-white border border-blue-cosmic/50": tab === t,
              "bg-navy-card text-silver-muted border border-navy-border hover:border-blue-cosmic/30": tab !== t,
            })}>
            {t === "active" ? `Active (${active.length})` : `History (${history.length})`}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {(tab === "active" ? active : history).length === 0 ? (
          <div className="glass-card p-12 text-center text-silver-muted">
            <Trophy className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>{tab === "active" ? "No active giveaways" : "No giveaway history"}</p>
          </div>
        ) : (
          (tab === "active" ? active : history).map((g) => (
            <div key={g.id} className="glass-card p-5 flex items-center gap-4">
              <Gift className={cn("w-10 h-10 p-2.5 rounded-xl", g.ended ? "bg-navy-card text-silver-muted" : "bg-orange-warn/20 text-orange-warn")} />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-white">{g.prize}</div>
                <div className="text-xs text-silver-muted">
                  {g.winnersCount} winner{g.winnersCount !== 1 ? "s" : ""} · Channel #{g.channelId} · Ends {new Date(g.endsAt).toLocaleString()}
                </div>
              </div>
              {!g.ended && (
                <button onClick={() => endGiveaway(g.id)}
                  className="btn-danger flex items-center gap-1.5 text-xs px-3 py-1.5">
                  <StopCircle className="w-3.5 h-3.5" /> End
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </ModulePage>
  );
}
