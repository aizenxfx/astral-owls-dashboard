"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";
import { Toggle } from "@/components/ui/ModuleComponents";
import { cn } from "@/lib/utils";

interface Responder { id: string; enabled: boolean; trigger: string; response: string; matchType: string; restrictChannels: string; restrictRoles: string }

const MATCH_TYPES = [
  { value: "contains", label: "Contains" },
  { value: "exact", label: "Exact Match" },
  { value: "startsWith", label: "Starts With" },
];

export default function AutoresponderPage() {
  const { guildId } = useParams() as { guildId: string };
  const [items, setItems] = useState<Responder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/config/${guildId}/autoresponder`)
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [guildId]);

  const add = () => setItems((i) => [...i, { id: Math.random().toString(), enabled: true, trigger: "", response: "", matchType: "contains", restrictChannels: "[]", restrictRoles: "[]" }]);
  const upd = (id: string, patch: Partial<Responder>) => setItems((i) => i.map((x) => x.id === id ? { ...x, ...patch } : x));
  const rem = (id: string) => setItems((i) => i.filter((x) => x.id !== id));

  return (
    <ModulePage title="Autoresponder" description="Automatically reply to messages matching specific triggers." icon={MessageSquare} iconColor="text-green-success" loading={loading}>
      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="section-title">Responder Rules</h3>
          <button onClick={add} className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Responder
          </button>
        </div>
        {items.length === 0 ? (
          <div className="text-center py-10 text-silver-muted">
            <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>No autoresponders configured.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="bg-navy-deep/60 rounded-xl p-4 border border-navy-border space-y-3">
                <div className="flex items-center justify-between">
                  <Toggle checked={item.enabled} onChange={(v) => upd(item.id, { enabled: v })} label="Enabled" />
                  <button onClick={() => rem(item.id)} className="text-red-danger"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-silver-muted mb-1">Trigger</label>
                    <input value={item.trigger} onChange={(e) => upd(item.id, { trigger: e.target.value })}
                      placeholder="e.g. !help" className="cosmic-input text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-silver-muted mb-1">Match Type</label>
                    <select value={item.matchType} onChange={(e) => upd(item.id, { matchType: e.target.value })}
                      className="cosmic-input text-sm" style={{ appearance: "none" }}>
                      {MATCH_TYPES.map((t) => <option key={t.value} value={t.value} style={{ background: "#0d1428" }}>{t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-silver-muted mb-1">Restrict to Channels (IDs)</label>
                    <input value={(JSON.parse(item.restrictChannels || "[]") as string[]).join(", ")}
                      onChange={(e) => upd(item.id, { restrictChannels: JSON.stringify(e.target.value.split(",").map((s) => s.trim()).filter(Boolean)) })}
                      placeholder="Leave empty for all channels" className="cosmic-input text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-silver-muted mb-1">Response</label>
                  <textarea value={item.response} onChange={(e) => upd(item.id, { response: e.target.value })}
                    placeholder="Bot response message…" rows={2} className="cosmic-input text-sm resize-y" />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4 flex justify-end">
          <button className="btn-primary px-6 py-2.5">Save Responders</button>
        </div>
      </div>
    </ModulePage>
  );
}
