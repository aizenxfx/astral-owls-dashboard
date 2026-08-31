"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Shield, Plus, CheckCircle, XCircle, Users, Lock, ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Guild {
  id: string;
  name: string;
  icon: string | null;
  botInstalled: boolean;
  permissions: string;
  owner: boolean;
}

function getBotInviteUrl(guildId: string) {
  return `/api/invite?guildId=${guildId}`;
}

export default function ServerSelectorPage() {
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/guilds")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setGuilds(data);
        else setError(data.error ?? "Failed to load guilds");
      })
      .catch(() => setError("Network error"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = guilds.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  const installed = filtered.filter((g) => g.botInstalled);
  const notInstalled = filtered.filter((g) => !g.botInstalled);

  return (
    <div className="min-h-screen bg-cosmic p-8 animate-fade-in">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-cosmic to-purple-deep flex items-center justify-center text-3xl shadow-glow-blue">
            🦉
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Select a Server</h1>
            <p className="text-silver-muted text-sm">
              Choose a server to manage with Asᴛʀᴀʟ Oᴡʟs
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="Search servers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cosmic-input max-w-sm"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 gap-3 text-silver-muted">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Loading your servers…</span>
          </div>
        ) : error ? (
          <div className="glass-card p-8 text-center">
            <XCircle className="w-10 h-10 text-red-danger mx-auto mb-3" />
            <p className="text-red-danger font-semibold">{error}</p>
          </div>
        ) : (
          <>
            {/* Installed */}
            {installed.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-4 h-4 text-green-success" />
                  <h2 className="font-bold text-white text-sm uppercase tracking-wider">
                    Asᴛʀᴀʟ Oᴡʟs Installed ({installed.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {installed.map((guild) => (
                    <Link
                      key={guild.id}
                      href={`/dashboard/${guild.id}`}
                      className="glass-card p-5 flex items-center gap-4 group cursor-pointer hover:scale-[1.02] transition-all"
                    >
                      {guild.icon ? (
                        <Image
                          src={guild.icon}
                          alt={guild.name}
                          width={48}
                          height={48}
                          className="rounded-full"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-navy-card flex items-center justify-center text-lg font-black text-blue-bright border border-navy-border">
                          {guild.name[0]}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-white truncate">{guild.name}</div>
                        <div className="text-xs text-silver-muted truncate">{guild.id}</div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="module-badge enabled">
                            <CheckCircle className="w-2.5 h-2.5" />
                            Bot Active
                          </span>
                          {guild.owner && (
                            <span className="module-badge" style={{ background: "rgba(245,158,11,0.15)", color: "#fbbf24", borderColor: "rgba(245,158,11,0.3)" }}>
                              Owner
                            </span>
                          )}
                        </div>
                      </div>
                      <Shield className="w-5 h-5 text-blue-bright group-hover:text-cyan-accent transition-colors" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Not installed */}
            {notInstalled.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <XCircle className="w-4 h-4 text-silver-muted" />
                  <h2 className="font-bold text-silver-muted text-sm uppercase tracking-wider">
                    Add Asᴛʀᴀʟ Oᴡʟs ({notInstalled.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {notInstalled.map((guild) => (
                    <div key={guild.id} className="glass-card p-5 flex items-center gap-4 opacity-70 hover:opacity-100 transition-all">
                      {guild.icon ? (
                        <Image
                          src={guild.icon}
                          alt={guild.name}
                          width={48}
                          height={48}
                          className="rounded-full grayscale"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-navy-card flex items-center justify-center text-lg font-black text-silver-muted border border-navy-border">
                          {guild.name[0]}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-silver-light truncate">{guild.name}</div>
                        <div className="text-xs text-silver-muted truncate">{guild.id}</div>
                      </div>
                      <a
                        href={`https://discord.com/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID}&permissions=8&scope=bot%20applications.commands&guild_id=${guild.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Bot
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filtered.length === 0 && (
              <div className="glass-card p-12 text-center">
                <Lock className="w-10 h-10 text-silver-muted mx-auto mb-3" />
                <p className="text-silver-muted">No manageable servers found.</p>
                <p className="text-xs text-silver-muted/50 mt-1">
                  You need the "Manage Server" permission in a guild to see it here.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
