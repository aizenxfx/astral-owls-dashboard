"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Crown, Plus, Trash2, Loader2 } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";
import { Toggle } from "@/components/ui/ModuleComponents";

interface RoleData { id: string; name: string; color: number; hoist: boolean; mentionable: boolean; managed: boolean; position: number }

export default function CustomRolePage() {
  const { guildId } = useParams() as { guildId: string };
  const [roles, setRoles] = useState<RoleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<RoleData | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("#5865F2");
  const [editHoist, setEditHoist] = useState(false);
  const [editMentionable, setEditMentionable] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const data = await fetch(`/api/guilds/${guildId}`).then((r) => r.json()).catch(() => null);
    if (data?.roles) setRoles(data.roles.filter((r: RoleData) => !r.managed).sort((a: RoleData, b: RoleData) => b.position - a.position));
    setLoading(false);
  };
  useEffect(() => { load(); }, [guildId]);

  const selectRole = (role: RoleData) => {
    setSelected(role);
    setEditName(role.name);
    setEditColor("#" + role.color.toString(16).padStart(6, "0"));
    setEditHoist(role.hoist);
    setEditMentionable(role.mentionable);
  };

  const intColor = (hex: string) => parseInt(hex.replace("#", ""), 16);

  return (
    <ModulePage title="Custom Role" description="Create, edit, and delete server roles from the dashboard." icon={Crown} iconColor="text-orange-warn" loading={loading}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Role list */}
        <div className="glass-card p-6">
          <h3 className="section-title mb-4">Server Roles ({roles.length})</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {roles.map((role) => (
              <button key={role.id}
                onClick={() => selectRole(role)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border text-left ${
                  selected?.id === role.id
                    ? "border-blue-cosmic/50 bg-blue-cosmic/15"
                    : "border-navy-border hover:border-blue-cosmic/30 bg-navy-deep/40"
                }`}>
                <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: "#" + role.color.toString(16).padStart(6, "0") }} />
                <span className="font-semibold text-sm text-white flex-1 truncate">{role.name}</span>
                {role.hoist && <span className="text-[10px] text-cyan-accent border border-cyan-accent/30 rounded px-1.5">HOIST</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="glass-card p-6">
          <h3 className="section-title mb-4">
            {selected ? `Edit: ${selected.name}` : "Select a role to edit"}
          </h3>
          {selected ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-white mb-1">Role Name</label>
                <input value={editName} onChange={(e) => setEditName(e.target.value)} className="cosmic-input" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-white mb-1">Role Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={editColor} onChange={(e) => setEditColor(e.target.value)}
                    className="w-12 h-10 rounded-lg border border-navy-border bg-navy-deep cursor-pointer" />
                  <span className="text-sm font-mono text-silver-muted">{editColor.toUpperCase()}</span>
                </div>
              </div>
              <Toggle checked={editHoist} onChange={setEditHoist} label="Hoist Role" description="Display this role separately in the member list." />
              <Toggle checked={editMentionable} onChange={setEditMentionable} label="Mentionable" description="Allow anyone to @mention this role." />
              <div className="pt-2 flex gap-3">
                <button
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    await fetch(`/api/roles/${guildId}/${selected.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: editName, color: intColor(editColor), hoist: editHoist, mentionable: editMentionable }),
                    });
                    await load();
                    setSaving(false);
                  }}
                  className="btn-primary flex items-center gap-2 flex-1">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Save Changes
                </button>
                <button
                  onClick={async () => {
                    if (!confirm(`Delete role "${selected.name}"?`)) return;
                    await fetch(`/api/roles/${guildId}/${selected.id}`, { method: "DELETE" });
                    setSelected(null);
                    await load();
                  }}
                  className="btn-danger flex items-center gap-1.5 px-4">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-silver-muted">
              <Crown className="w-8 h-8 mx-auto mb-3 opacity-40" />
              <p>Select a role from the list to edit it.</p>
            </div>
          )}
        </div>
      </div>
    </ModulePage>
  );
}
