import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUptime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h ${m % 60}m`;
  if (h > 0) return `${h}h ${m % 60}m`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

export function formatBytes(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb.toFixed(0)} MB`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact" }).format(n);
}

export function relativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const dy = Math.floor(h / 24);
  return `${dy}d ago`;
}

export function parseJsonSafe<T>(str: string, fallback: T): T {
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

/**
 * Calculates a protection score (0–100) based on enabled security modules.
 */
export function calcProtectionScore(opts: {
  antinukeEnabled: boolean;
  antibetrayEnabled: boolean;
  automodEnabled: boolean;
  loggingEnabled: boolean;
  welcomerEnabled: boolean;
}): number {
  let score = 0;
  if (opts.antinukeEnabled) score += 35;
  if (opts.antibetrayEnabled) score += 30;
  if (opts.automodEnabled) score += 20;
  if (opts.loggingEnabled) score += 10;
  if (opts.welcomerEnabled) score += 5;
  return Math.min(score, 100);
}

export function protectionLabel(score: number): {
  label: string;
  color: string;
  glow: string;
} {
  if (score <= 39) return { label: "High Risk", color: "text-red-danger", glow: "shadow-glow-red" };
  if (score <= 70) return { label: "Moderate", color: "text-orange-warn", glow: "" };
  if (score <= 90) return { label: "Protected", color: "text-blue-bright", glow: "shadow-glow-blue" };
  return { label: "Fully Secured", color: "text-green-success", glow: "shadow-glow-green" };
}
