"use client";

import { useEffect, useState } from "react";
import { formatUptime, formatBytes } from "@/lib/utils";
import { Wifi, WifiOff, Activity, Cpu, MemoryStick, Clock, Radio } from "lucide-react";

interface BotStatus {
  online: boolean;
  latency: number;
  guildCount: number;
  userCount: number;
  uptimeMs: string;
  memoryMB: number;
  cpuPercent: number;
  shardCount: number;
  shardId: number;
  apiStatus: string;
  wsConnected: boolean;
  updatedAt: string | null;
}

export default function FooterStatusBar() {
  const [status, setStatus] = useState<BotStatus | null>(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    const es = new EventSource("/api/sse");

    es.addEventListener("status", (e) => {
      try {
        const data = JSON.parse(e.data) as BotStatus;
        setStatus(data);
        setLastUpdated(new Date());
        setSseConnected(true);
      } catch {}
    });

    es.onerror = () => {
      setSseConnected(false);
    };

    es.onopen = () => {
      setSseConnected(true);
    };

    return () => es.close();
  }, []);

  const online = status?.online ?? false;
  const wsConnected = status?.wsConnected ?? false;

  return (
    <footer className="h-9 flex items-center gap-6 px-5 border-t border-navy-border bg-navy-deep/90 backdrop-blur-sm text-[11px] shrink-0 overflow-x-auto">
      {/* Discord connection */}
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        {online ? (
          <span className="status-dot online" />
        ) : (
          <span className="status-dot offline" />
        )}
        <span className={online ? "text-green-success" : "text-red-danger"}>
          {online ? "Connected to Discord" : "Bot Offline"}
        </span>
      </div>

      <div className="w-px h-4 bg-navy-border" />

      {/* SSE / WS */}
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        {sseConnected ? (
          <Wifi className="w-3 h-3 text-cyan-accent" />
        ) : (
          <WifiOff className="w-3 h-3 text-red-danger" />
        )}
        <span className={sseConnected ? "text-cyan-accent" : "text-red-danger"}>
          {sseConnected ? "SSE Connected" : "SSE Disconnected"}
        </span>
      </div>

      <div className="w-px h-4 bg-navy-border" />

      {/* Shard */}
      <div className="flex items-center gap-1.5 whitespace-nowrap text-silver-muted">
        <Radio className="w-3 h-3 text-purple-neon" />
        <span>
          Shard {status?.shardId ?? 0}/{(status?.shardCount ?? 1) - 1}
        </span>
      </div>

      <div className="w-px h-4 bg-navy-border" />

      {/* Latency */}
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        <Activity className="w-3 h-3 text-blue-bright" />
        <span className={
          (status?.latency ?? 0) > 200
            ? "text-orange-warn"
            : (status?.latency ?? 0) > 100
            ? "text-yellow-400"
            : "text-green-success"
        }>
          {status?.latency ?? 0}ms
        </span>
      </div>

      <div className="w-px h-4 bg-navy-border" />

      {/* Memory */}
      <div className="flex items-center gap-1.5 whitespace-nowrap text-silver-muted">
        <MemoryStick className="w-3 h-3 text-purple-neon" />
        {formatBytes(status?.memoryMB ?? 0)}
      </div>

      <div className="w-px h-4 bg-navy-border" />

      {/* CPU */}
      <div className="flex items-center gap-1.5 whitespace-nowrap text-silver-muted">
        <Cpu className="w-3 h-3 text-cyan-accent" />
        {(status?.cpuPercent ?? 0).toFixed(1)}%
      </div>

      <div className="w-px h-4 bg-navy-border" />

      {/* Uptime */}
      <div className="flex items-center gap-1.5 whitespace-nowrap text-silver-muted">
        <Clock className="w-3 h-3 text-blue-glow" />
        {status?.uptimeMs ? formatUptime(parseInt(status.uptimeMs)) : "—"}
      </div>

      {/* Spacer */}
      <div className="ml-auto flex items-center gap-1.5 text-silver-muted/50 whitespace-nowrap">
        Updated {lastUpdated ? lastUpdated.toLocaleTimeString() : "—"}
      </div>
    </footer>
  );
}
