"use client";

import { useState, useCallback } from "react";
import { CheckCircle, XCircle, Loader2, AlertTriangle, Save } from "lucide-react";
import { cn } from "@/lib/utils";

interface UseModuleConfigReturn<T> {
  config: T | null;
  setConfig: React.Dispatch<React.SetStateAction<T | null>>;
  saving: boolean;
  saved: boolean;
  error: string | null;
  save: () => Promise<void>;
  update: (patch: Partial<T>) => void;
}

export function useModuleConfig<T extends object>(
  guildId: string,
  module: string,
  defaults: T
): UseModuleConfigReturn<T> {
  const [config, setConfig] = useState<T | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback((patch: Partial<T>) => {
    setConfig((prev) => ({ ...(prev ?? defaults), ...patch }));
    setSaved(false);
  }, [defaults]);

  const save = useCallback(async () => {
    if (!config) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/config/${guildId}/${module}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to save");
      } else {
        const updated = await res.json();
        setConfig(updated);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  }, [config, guildId, module]);

  return { config, setConfig, saving, saved, error, save, update };
}

// ─── Toggle ────────────────────────────────────────────────────────────────

interface ToggleProps {
  checked: boolean;
  onChange: (val: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, description, disabled }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      {(label || description) && (
        <div className="flex-1 min-w-0">
          {label && <div className="text-sm font-semibold text-white">{label}</div>}
          {description && <div className="text-xs text-silver-muted mt-0.5">{description}</div>}
        </div>
      )}
      <label className="toggle-track flex-shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <span className="toggle-slider" />
      </label>
    </div>
  );
}

// ─── Select ────────────────────────────────────────────────────────────────

interface SelectOption { value: string; label: string }

interface SelectProps {
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (val: string) => void;
  description?: string;
}

export function Select({ label, value, options, onChange, description }: SelectProps) {
  return (
    <div>
      {label && <label className="block text-sm font-semibold text-white mb-1">{label}</label>}
      {description && <p className="text-xs text-silver-muted mb-2">{description}</p>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cosmic-input"
        style={{ appearance: "none" }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} style={{ background: "#0d1428" }}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// ─── NumberInput ───────────────────────────────────────────────────────────

interface NumberInputProps {
  label?: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  description?: string;
}

export function NumberInput({ label, value, onChange, min, max, description }: NumberInputProps) {
  return (
    <div>
      {label && <label className="block text-sm font-semibold text-white mb-1">{label}</label>}
      {description && <p className="text-xs text-silver-muted mb-2">{description}</p>}
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        className="cosmic-input"
      />
    </div>
  );
}

// ─── TextInput ─────────────────────────────────────────────────────────────

interface TextInputProps {
  label?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  description?: string;
  multiline?: boolean;
  rows?: number;
}

export function TextInput({ label, value, onChange, placeholder, description, multiline, rows }: TextInputProps) {
  return (
    <div>
      {label && <label className="block text-sm font-semibold text-white mb-1">{label}</label>}
      {description && <p className="text-xs text-silver-muted mb-2">{description}</p>}
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows ?? 3}
          className="cosmic-input resize-y"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="cosmic-input"
        />
      )}
    </div>
  );
}

// ─── Card Section ──────────────────────────────────────────────────────────

export function ConfigSection({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("glass-card p-6", className)}>
      <h3 className="section-title mb-5">{title}</h3>
      <div className="space-y-5">{children}</div>
    </div>
  );
}

// ─── Save Bar ──────────────────────────────────────────────────────────────

interface SaveBarProps {
  saving: boolean;
  saved: boolean;
  error: string | null;
  onSave: () => void;
  moduleName: string;
}

export function SaveBar({ saving, saved, error, onSave, moduleName }: SaveBarProps) {
  return (
    <div className="flex items-center justify-between pt-2">
      <div className="flex items-center gap-2">
        {saved && (
          <span className="flex items-center gap-1.5 text-green-success text-sm animate-fade-in">
            <CheckCircle className="w-4 h-4" /> Saved successfully
          </span>
        )}
        {error && (
          <span className="flex items-center gap-1.5 text-red-danger text-sm">
            <XCircle className="w-4 h-4" /> {error}
          </span>
        )}
      </div>
      <button
        onClick={onSave}
        disabled={saving}
        className="btn-primary flex items-center gap-2 px-6 py-2.5"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? "Saving…" : `Save ${moduleName}`}
      </button>
    </div>
  );
}

// ─── Module Page Wrapper ───────────────────────────────────────────────────

interface ModulePageProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  loading?: boolean;
  children: React.ReactNode;
}

export function ModulePage({ title, description, icon: Icon, iconColor = "text-blue-bright", loading, children }: ModulePageProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-silver-muted">
        <Loader2 className="w-6 h-6 animate-spin" /> Loading {title}…
      </div>
    );
  }
  return (
    <div className="p-6 space-y-6 animate-fade-in max-w-4xl">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-cosmic to-purple-deep flex items-center justify-center shadow-glow-blue">
          <Icon className={cn("w-6 h-6", iconColor)} />
        </div>
        <div>
          <h1 className="text-xl font-black text-white">{title}</h1>
          <p className="text-sm text-silver-muted">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
