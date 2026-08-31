"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Settings, Globe, Shield, Hash } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";
import { Loader2 } from "lucide-react";

interface GuildData { id: string; name: string; icon: string | null; verificationLevel: number; afkTimeout: number; boostLevel: number; memberCount: number; channelCount: number; roleCount: number; createdAt: string; features: string[] }

const VERIFY = ["None", "Low", "Medium", "High", "Very High"];
const AFK_TIMEOUTS = [60, 300, 900, 1800, 3600];

export default function ServerSettingsPage() {
  const { guildId } = useParams() as { guildId: string };
  const [guild, setGuild] = useState<GuildData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/guilds/${guildId}`)
      .then((r) => r.json())
      .then(setGuild)
      .finally(() => setLoading(false));
  }, [guildId]);

  if (loading) return (
    <div className="flex items-center justify-center h-64 gap-3 text-silver-muted">
      <Loader2 className="w-6 h-6 animate-spin" /> Loading settings…
    </div>
  );

  const g = guild!;

  return (
    <ModulePage title="Server Settings" description="View your current Discord server configuration." icon={Settings} iconColor="text-silver-muted">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { icon: Globe, label: "Verification Level", value: VERIFY[g?.verificationLevel ?? 0] },
          { icon: Shield, label: "Boost Level", value: `Level ${g?.boostLevel ?? 0}` },
          { icon: Hash, label: "AFK Timeout", value: `${(g?.afkTimeout ?? 300) / 60}m` },
          { icon: Settings, label: "Server Created", value: g?.createdAt ? new Date(g.createdAt).toLocaleDateString() : "—" },
        ].map((s) => (
          <div key={s.label} className="glass-card p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-navy-card border border-navy-border flex items-center justify-center">
              <s.icon className="w-5 h-5 text-blue-bright" />
            </div>
            <div>
              <div className="text-xs text-silver-muted">{s.label}</div>
              <div className="font-bold text-white">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {g?.features?.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="section-title mb-4">Server Features</h3>
          <div className="flex flex-wrap gap-2">
            {g.features.map((f: string) => (
              <span key={f} className="text-xs font-semibold bg-blue-cosmic/20 text-blue-glow border border-blue-cosmic/30 rounded-lg px-3 py-1.5">
                {f.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="glass-card p-5 flex items-start gap-3 border-blue-cosmic/30">
        <Settings className="w-4 h-4 text-blue-bright mt-0.5 flex-shrink-0" />
        <p className="text-xs text-silver-muted leading-relaxed">
          Server settings like verification level and AFK timeout are managed directly in Discord.
          This panel reflects the current live values fetched from the Discord API.
          Changes made in Discord will appear here after a page refresh.
        </p>
      </div>
    </ModulePage>
  );
}
