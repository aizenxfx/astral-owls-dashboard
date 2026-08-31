"use client";

import { useParams } from "next/navigation";
import { Gavel, Shield, UserCheck, AlertTriangle } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";

export default function ModerationPage() {
  const { guildId } = useParams() as { guildId: string };

  return (
    <ModulePage
      title="Moderation Engine"
      description="Manual and automated disciplinary controls for Asᴛʀᴀʟ Oᴡʟs administrators."
      icon={Gavel}
      iconColor="text-orange-warn"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card p-6 space-y-3">
          <div className="flex items-center gap-3 text-cyan-accent">
            <Shield className="w-5 h-5" />
            <h3 className="font-bold text-white text-base">Automod Synergy</h3>
          </div>
          <p className="text-xs text-silver-muted leading-relaxed">
            All moderation actions, timeouts, warnings, kicks, and bans performed manually or through Automod are synchronized directly to the bot's audit log and moderation history.
          </p>
        </div>

        <div className="glass-card p-6 space-y-3">
          <div className="flex items-center gap-3 text-purple-neon">
            <UserCheck className="w-5 h-5" />
            <h3 className="font-bold text-white text-base">Staff Hierarchy Protection</h3>
          </div>
          <p className="text-xs text-silver-muted leading-relaxed">
            Asᴛʀᴀʟ Oᴡʟs automatically prevents lower-ranked moderators from taking punitive actions against server administrators or extra owners.
          </p>
        </div>
      </div>
    </ModulePage>
  );
}
