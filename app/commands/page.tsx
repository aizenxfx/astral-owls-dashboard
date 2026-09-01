"use client";

import React from "react";
import DiscordModuleSelector from "@/components/discord/ModuleSelector";
import Link from "next/link";
import { ArrowLeft, Terminal, Shield, Sparkles } from "lucide-react";

export default function CommandsPage() {
  return (
    <div className="min-h-screen bg-[#0a0b0d] text-[#dbdee1] flex flex-col justify-between py-10 px-4 sm:px-6">
      {/* Header Bar */}
      <div className="max-w-xl mx-auto w-full mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-semibold text-[#949ba4] hover:text-white transition-colors bg-[#111214] px-3 py-1.5 rounded-lg border border-[#232428]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </Link>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-mono text-[#949ba4]">Bot Gateway Active</span>
        </div>
      </div>

      {/* Main Interactive Module Selector */}
      <main className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full max-w-xl mb-4 text-center">
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center justify-center gap-2">
            <Terminal className="w-5 h-5 text-[#5865f2]" /> Command Explorer
          </h1>
          <p className="text-xs text-[#949ba4] mt-1">
            Interactive Discord-style external command module selector and documentation
          </p>
        </div>

        <DiscordModuleSelector />
      </main>

      {/* Bottom spacer */}
      <footer className="mt-8 text-center text-[11px] text-[#4e5058]">
        Astral Owls Security & Moderation Infrastructure
      </footer>
    </div>
  );
}
