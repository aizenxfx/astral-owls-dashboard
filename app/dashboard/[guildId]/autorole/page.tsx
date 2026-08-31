"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Users, Plus, Trash2, Loader2 } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";
import { Toggle } from "@/components/ui/ModuleComponents";

interface AutoroleItem { id: string; enabled: boolean; roleId: string; botOnly: boolean; humanOnly: boolean }

export default function AutorolePage() {
  const { guildId } = useParams() as { guildId: string };
  const [roles, setRoles] = useState<AutoroleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const d = await fetch(`/api/config/${guildId}/autorole`).then((r) => r.json()).catch(() => []);
    setRoles(Array.isArray(d) ? d : []);
    setLoading(false);
  };
  useEffect(() => { load(); }, [guildId]);

  const addRole = () => setRoles((r) => [...r, { id: Math.random().toString(), enabled: true, roleId: "", botOnly: false, humanOnly: true }]);
  const updateRole = (id: string, patch: Partial<AutoroleItem>) =>
    setRoles((r) => r.map((item) => item.id === id ? { ...item, ...patch } : item));
  const removeRole = (id: string) => setRoles((r) => r.filter((item) => item.id !== id));

  const save = async () => {
    setSaving(true);
    for (const role of roles) {
      if (!role.roleId) continue;
      await fetch(`/api/config/${guildId}/autorole-item`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(role),
      });
    }
    setSaving(false);
  };

  return (
    <ModulePage title="Autorole" description="Automatically assign roles to new members when they join." icon={Users} iconColor="text-blue-bright" loading={loading}>
      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="section-title">Configured Autoroles</h3>
          <button onClick={addRole} className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Role
          </button>
        </div>
        {roles.length === 0 ? (
          <div className="text-center py-10 text-silver-muted">
            <Users className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>No autoroles configured. Add one above.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {roles.map((role) => (
              <div key={role.id} className="bg-navy-deep/60 rounded-xl p-4 border border-navy-border space-y-3">
                <div className="flex items-center gap-3">
                  <input value={role.roleId} onChange={(e) => updateRole(role.id, { roleId: e.target.value })}
                    placeholder="Role ID" className="cosmic-input flex-1" />
                  <Toggle checked={role.enabled} onChange={(v) => updateRole(role.id, { enabled: v })} />
                  <button onClick={() => removeRole(role.id)} className="text-red-danger hover:text-red-glow transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-4">
                  <Toggle checked={role.humanOnly} onChange={(v) => updateRole(role.id, { humanOnly: v, botOnly: v ? false : role.botOnly })}
                    label="Humans Only" />
                  <Toggle checked={role.botOnly} onChange={(v) => updateRole(role.id, { botOnly: v, humanOnly: v ? false : role.humanOnly })}
                    label="Bots Only" />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4 flex justify-end">
          <button onClick={save} disabled={saving} className="btn-primary px-6 py-2.5 flex items-center gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {saving ? "Saving…" : "Save Autoroles"}
          </button>
        </div>
      </div>
    </ModulePage>
  );
}
