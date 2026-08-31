"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Database, Plus, Trash2, RotateCcw, Info, Loader2, AlertTriangle } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";
import { relativeTime } from "@/lib/utils";

interface BackupItem {
  id: string; name: string; createdBy: string;
  sizeBytes: number; createdAt: string; restoredAt: string | null;
}

export default function BackupPage() {
  const { guildId } = useParams() as { guildId: string };
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [backupName, setBackupName] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    const data = await fetch(`/api/backup/${guildId}`).then((r) => r.json());
    setBackups(Array.isArray(data) ? data : []);
    setLoading(false);
  };
  useEffect(() => { load(); }, [guildId]);

  const create = async () => {
    setCreating(true);
    await fetch(`/api/backup/${guildId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: backupName || `Backup ${new Date().toLocaleString()}` }),
    });
    setBackupName("");
    await load();
    setCreating(false);
  };

  const del = async (id: string) => {
    setDeletingId(id);
    await fetch(`/api/backup/${guildId}?id=${id}`, { method: "DELETE" });
    await load();
    setDeletingId(null);
  };

  const fmtSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <ModulePage
      title="Backup"
      description="Create and restore server configuration backups."
      icon={Database}
      iconColor="text-cyan-accent"
      loading={loading}
    >
      {/* Warning */}
      <div className="glass-card p-4 flex items-start gap-3 border-orange-warn/30">
        <AlertTriangle className="w-5 h-5 text-orange-warn flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-orange-warn mb-1">Discord API Limitations</p>
          <p className="text-xs text-silver-muted leading-relaxed">
            Backups capture: server settings, roles, role permissions, categories, channels, channel topics, slowmode,
            and permission overwrites. Due to Discord API restrictions, <strong className="text-white">message history,
            member data, and emoji cannot be backed up or restored</strong>. Channel and role IDs will change on
            restoration. The bot requires Administrator permission to perform a restore.
          </p>
        </div>
      </div>

      {/* Create */}
      <div className="glass-card p-6">
        <h3 className="section-title mb-4"><Plus className="w-4 h-4 text-green-success" /> Create Backup</h3>
        <div className="flex gap-3">
          <input
            value={backupName}
            onChange={(e) => setBackupName(e.target.value)}
            placeholder={`Backup ${new Date().toLocaleDateString()}`}
            className="cosmic-input flex-1"
          />
          <button onClick={create} disabled={creating} className="btn-primary flex items-center gap-2 px-5 py-2.5 whitespace-nowrap">
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            {creating ? "Capturing…" : "Create Backup"}
          </button>
        </div>
        <p className="text-xs text-silver-muted mt-2">
          Capturing will take a snapshot of all roles, channels, and server settings via the Discord API.
        </p>
      </div>

      {/* Backup list */}
      <div className="glass-card p-6">
        <h3 className="section-title mb-4">Backup History ({backups.length})</h3>
        {backups.length === 0 ? (
          <div className="text-center py-10 text-silver-muted">
            <Database className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>No backups yet. Create your first backup above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {backups.map((b) => (
              <div key={b.id} className="flex items-center gap-4 bg-navy-deep/60 rounded-xl p-4 border border-navy-border/50">
                <Database className="w-9 h-9 p-2 rounded-xl bg-cyan-accent/15 text-cyan-accent flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white truncate">{b.name}</div>
                  <div className="text-xs text-silver-muted">
                    {fmtSize(b.sizeBytes)} · Created {relativeTime(b.createdAt)}
                    {b.restoredAt && ` · Last restored ${relativeTime(b.restoredAt)}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (confirm(`⚠ Restoring this backup will overwrite current server configuration. Channel and role IDs WILL change. Proceed?`))
                        alert("Restore functionality requires the bot process to be running and implement the restore endpoint. The backup data is ready in the database.");
                    }}
                    className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5"
                    title="Restore Backup"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restore
                  </button>
                  <button
                    onClick={() => del(b.id)}
                    disabled={deletingId === b.id}
                    className="btn-danger text-xs px-3 py-1.5 flex items-center gap-1.5"
                  >
                    {deletingId === b.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModulePage>
  );
}
