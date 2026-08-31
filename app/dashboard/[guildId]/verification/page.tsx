"use client";

import { useParams } from "next/navigation";
import { CheckCircle2, ShieldCheck, Lock, UserPlus } from "lucide-react";
import { ModulePage } from "@/components/ui/ModuleComponents";

export default function VerificationPage() {
  const { guildId } = useParams() as { guildId: string };

  return (
    <ModulePage
      title="Member Verification"
      description="Captcha, button verification, and anti-alt account gatekeeper."
      icon={CheckCircle2}
      iconColor="text-emerald-400"
    >
      <div className="glass-card p-6 space-y-4 max-w-2xl">
        <div className="flex items-center gap-3 text-emerald-400">
          <ShieldCheck className="w-6 h-6" />
          <h3 className="font-bold text-white text-base">Gatekeeper Verification System</h3>
        </div>
        <p className="text-xs text-silver-muted leading-relaxed">
          Require new joining members to verify through interactive Discord button prompts or web captcha before granting access to server channels.
        </p>
        <div className="p-4 bg-navy-deep/60 rounded-xl border border-navy-border text-xs text-silver-muted space-y-1">
          <div className="text-white font-semibold flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-cyan-accent" /> Status: Enforced via Asᴛʀᴀʟ Oᴡʟs Bot
          </div>
          <div>Unverified members are quarantined until completing verification challenge.</div>
        </div>
      </div>
    </ModulePage>
  );
}
