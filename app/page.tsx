"use client";

import { signIn } from "next-auth/react";
import Image from "next/image";
import {
  Shield, Zap, Bot, Lock, Activity, Star,
  ChevronRight, Server, Users, Bell
} from "lucide-react";

const features = [
  { icon: Shield, title: "Antinuke Protection", desc: "Real-time server protection against mass destruction events with auto-recovery." },
  { icon: Lock, title: "AntiBetray", desc: "Detect and neutralize insider threats before they harm your community." },
  { icon: Zap, title: "Automod", desc: "Advanced spam, link, caps, and raid protection with customizable thresholds." },
  { icon: Activity, title: "Detailed Logging", desc: "Every action logged — moderation, security, members, roles and more." },
  { icon: Star, title: "Giveaways", desc: "Create and manage server giveaways with role requirements and auto-selection." },
  { icon: Bell, title: "Welcomer", desc: "Beautiful, customizable welcome and leave messages with embed support." },
];

const stats = [
  { icon: Server, label: "Servers Protected", value: "1,200+" },
  { icon: Users, label: "Users Served", value: "480K+" },
  { icon: Shield, label: "Threats Blocked", value: "98K+" },
  { icon: Bot, label: "Commands Executed", value: "2M+" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cosmic relative overflow-hidden">
      {/* Background stars */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[...Array(60)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() > 0.8 ? "2px" : "1px",
              height: Math.random() > 0.8 ? "2px" : "1px",
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.1,
              animation: `pulse ${2 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Cosmic glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-cosmic opacity-10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-deep opacity-8 rounded-full blur-3xl pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-navy-border/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-cosmic to-purple-deep flex items-center justify-center text-xl shadow-glow-blue">
            🦉
          </div>
          <div>
            <span className="font-bold text-white text-lg tracking-tight">Asᴛʀᴀʟ Oᴡʟs</span>
            <div className="text-xs text-silver-muted -mt-0.5">Discord Security Bot</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={process.env.NEXT_PUBLIC_SUPPORT_SERVER ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost text-sm px-4 py-2"
          >
            Support Server
          </a>
          <button
            onClick={() => signIn("discord", { callbackUrl: "/dashboard" })}
            className="btn-primary px-5 py-2.5 flex items-center gap-2 text-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.004.066.04.127.091.166a19.85 19.85 0 0 0 5.993 3.032.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.07 13.07 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.032.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
            </svg>
            Login with Discord
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 py-24 max-w-5xl mx-auto">
        <div className="animate-float mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-cosmic via-purple-deep to-cyan-accent flex items-center justify-center text-5xl shadow-glow-blue mx-auto">
            🦉
          </div>
        </div>

        <div className="inline-flex items-center gap-2 bg-navy-panel border border-navy-border rounded-full px-4 py-1.5 mb-6 text-sm">
          <span className="status-dot online" />
          <span className="text-silver-muted">Bot is live and protecting servers</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-black text-white mb-4 leading-tight">
          <span className="bg-gradient-to-r from-blue-glow via-cyan-accent to-purple-glow bg-clip-text text-transparent glow-blue">
            Asᴛʀᴀʟ Oᴡʟs
          </span>
        </h1>
        <p className="text-xl md:text-2xl font-semibold text-silver-light mb-4">
          Premium Discord Security & Management
        </p>
        <p className="text-silver-muted max-w-2xl mb-10 leading-relaxed">
          The most advanced Discord bot for server protection, moderation, automation,
          and management. One dashboard to rule them all.
        </p>

        <div className="flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => signIn("discord", { callbackUrl: "/dashboard" })}
            className="btn-primary px-8 py-3.5 text-base flex items-center gap-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.004.066.04.127.091.166a19.85 19.85 0 0 0 5.993 3.032.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.07 13.07 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.032.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
            </svg>
            Open Dashboard
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="glass-card p-5 text-center">
              <s.icon className="w-6 h-6 text-blue-bright mx-auto mb-2" />
              <div className="text-2xl font-black text-white">{s.value}</div>
              <div className="text-xs text-silver-muted mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-white text-center mb-3">Everything You Need</h2>
        <p className="text-silver-muted text-center mb-12">
          15 powerful modules, one unified dashboard
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="glass-card p-6 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-cosmic to-purple-deep flex items-center justify-center mb-4 group-hover:shadow-glow-blue transition-all">
                <f.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-silver-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-navy-border/50 py-6 text-center text-sm text-silver-muted">
        © 2026 Asᴛʀᴀʟ Oᴡʟs · Premium Discord Security Bot
      </footer>
    </div>
  );
}
