"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ClipboardList, CheckCircle, XCircle, AlertTriangle, Filter, Loader2 } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";
import { relativeTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface LogEntry {
  id: string; userId: string; username: string; action: string;
  module: string; result: string; createdAt: string; details: string;
}

const MODULES = [
  "all", "antinuke", "antibetray", "automod", "welcomer", "logging",
  "autorole", "autoreact", "autoresponder", "giveaway", "embed",
  "backup", "settings"
];

const RESULT_COLORS: Record<string, string> = {
  success: "text-green-success",
  failed: "text-red-danger",
  partial: "text-orange-warn",
};

export default function AuditLogsPage() {
  const { guildId } = useParams() as { guildId: string };
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [module, setModule] = useState("all");
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    const qs = new URLSearchParams({ page: String(page), limit: "30", ...(module !== "all" ? { module } : {}) });
    const data = await fetch(`/api/audit/${guildId}?${qs}`).then((r) => r.json()).catch(() => ({ logs: [], total: 0 }));
    setLogs(data.logs ?? []);
    setTotal(data.total ?? 0);
    setLoading(false);
  };

  useEffect(() => { load(); }, [guildId, module, page]);

  const totalPages = Math.max(1, Math.ceil(total / 30));

  return (
    <ModulePage
      title="Audit Logs"
      description="Real-time record of all bot actions and configuration changes."
      icon={ClipboardList}
      iconColor="text-blue-bright"
    >
      {/* Filter bar */}
      <div className="flex flex-wrap gap-2">
        {MODULES.map((m) => (
          <button key={m} onClick={() => { setModule(m); setPage(1); }}
            className={cn("px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border capitalize", {
              "bg-blue-cosmic text-white border-blue-cosmic/50": module === m,
              "bg-navy-card text-silver-muted border-navy-border hover:border-blue-cosmic/30": module !== m,
            })}>
            {m}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 gap-3 text-silver-muted">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading logs…
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-20 text-silver-muted">
            <ClipboardList className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>No audit logs found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-border text-silver-muted text-left">
                  <th className="px-4 py-3 font-semibold">Time</th>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Module</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={log.id}
                    className={cn("border-b border-navy-border/40 hover:bg-navy-card/50 transition-colors", { "bg-navy-deep/20": i % 2 === 0 })}>
                    <td className="px-4 py-3 text-silver-muted font-mono text-xs whitespace-nowrap">
                      {relativeTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-white font-semibold">
                      {log.username}
                      <div className="text-xs text-silver-muted font-mono">{log.userId}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold bg-blue-cosmic/20 text-blue-glow border border-blue-cosmic/30 rounded px-2 py-0.5 capitalize">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-silver-light max-w-xs truncate">{log.action}</td>
                    <td className="px-4 py-3">
                      <span className={cn("font-semibold capitalize flex items-center gap-1.5", RESULT_COLORS[log.result] ?? "text-silver-muted")}>
                        {log.result === "success" && <CheckCircle className="w-3.5 h-3.5" />}
                        {log.result === "failed" && <XCircle className="w-3.5 h-3.5" />}
                        {log.result === "partial" && <AlertTriangle className="w-3.5 h-3.5" />}
                        {log.result}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 30 && (
        <div className="flex items-center justify-between text-sm text-silver-muted">
          <span>Showing {((page - 1) * 30) + 1}–{Math.min(page * 30, total)} of {total}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-30">← Prev</button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-30">Next →</button>
          </div>
        </div>
      )}
    </ModulePage>
  );
}
