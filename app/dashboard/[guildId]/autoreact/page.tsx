"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Heart, Plus, Trash2, Loader2 } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";
import { Toggle } from "@/components/ui/ModuleComponents";

interface AutoreactItem { id: string; enabled: boolean; channelId: string; trigger: string; emojis: string }

export default function AutoreactPage() {
  const { guildId } = useParams() as { guildId: string };
  const [items, setItems] = useState<AutoreactItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const d = await fetch(`/api/config/${guildId}/autoreact`).then((r) => r.json()).catch(() => []);
    setItems(Array.isArray(d) ? d : []);
    setLoading(false);
  };
  useEffect(() => { load(); }, [guildId]);

  const add = () => setItems((i) => [...i, { id: Math.random().toString(), enabled: true, channelId: "", trigger: "", emojis: "[]" }]);
  const upd = (id: string, patch: Partial<AutoreactItem>) => setItems((i) => i.map((x) => x.id === id ? { ...x, ...patch } : x));
  const rem = (id: string) => setItems((i) => i.filter((x) => x.id !== id));

  return (
    <ModulePage title="Autoreact" description="Automatically react to messages with emojis based on channel or keyword triggers." icon={Heart} iconColor="text-red-danger" loading={loading}>
      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="section-title">Autoreact Rules</h3>
          <button onClick={add} className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Rule
          </button>
        </div>
        {items.length === 0 ? (
          <div className="text-center py-10 text-silver-muted">
            <Heart className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>No autoreact rules yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="bg-navy-deep/60 rounded-xl p-4 border border-navy-border space-y-3">
                <div className="flex items-center justify-between">
                  <Toggle checked={item.enabled} onChange={(v) => upd(item.id, { enabled: v })} label="Enabled" />
                  <button onClick={() => rem(item.id)} className="text-red-danger hover:text-red-glow"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-silver-muted mb-1">Channel ID</label>
                    <input value={item.channelId} onChange={(e) => upd(item.id, { channelId: e.target.value })}
                      placeholder="Leave empty for all channels" className="cosmic-input text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-silver-muted mb-1">Trigger Keyword (optional)</label>
                    <input value={item.trigger} onChange={(e) => upd(item.id, { trigger: e.target.value })}
                      placeholder="e.g. giveaway, announcement" className="cosmic-input text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-silver-muted mb-1">Emojis (comma-separated)</label>
                  <input
                    value={(JSON.parse(item.emojis || "[]") as string[]).join(", ")}
                    onChange={(e) => upd(item.id, { emojis: JSON.stringify(e.target.value.split(",").map((s) => s.trim()).filter(Boolean)) })}
                    placeholder="🎉, ⭐, 🔥" className="cosmic-input text-sm" />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4 flex justify-end">
          <button className="btn-primary px-6 py-2.5">Save Autoreacts</button>
        </div>
      </div>
    </ModulePage>
  );
}
