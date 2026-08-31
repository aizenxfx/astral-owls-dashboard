"use client";

import { signOut } from "next-auth/react";
import Image from "next/image";
import { ExternalLink, LogOut, ChevronDown, Shield } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Guild {
  id: string;
  name: string;
  icon: string | null;
}

interface User {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  id?: string;
}

interface HeaderProps {
  guild: Guild | null;
  user: User | null;
  isOwner?: boolean;
}

export default function Header({ guild, user, isOwner }: HeaderProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-navy-border bg-navy-deep/80 backdrop-blur-md relative z-30">
      {/* Left: Logo + Guild */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-cosmic to-purple-deep flex items-center justify-center text-lg shadow-glow-blue">
            🦉
          </div>
          <span className="font-bold text-white text-sm hidden sm:block">Asᴛʀᴀʟ Oᴡʟs</span>
        </div>

        {guild && (
          <>
            <span className="text-navy-border font-bold text-lg">/</span>
            <div className="flex items-center gap-2">
              {guild.icon ? (
                <Image
                  src={guild.icon}
                  alt={guild.name}
                  width={28}
                  height={28}
                  className="rounded-full"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-navy-card flex items-center justify-center text-xs font-bold text-silver-muted">
                  {guild.name[0]}
                </div>
              )}
              <span className="font-semibold text-white text-sm">{guild.name}</span>
            </div>
          </>
        )}
      </div>

      {/* Right: Actions + User */}
      <div className="flex items-center gap-3">
        <a
          href={process.env.NEXT_PUBLIC_SUPPORT_SERVER ?? "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1.5 hidden sm:flex"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Support
        </a>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-2.5 bg-navy-card border border-navy-border rounded-xl px-3 py-1.5 hover:border-blue-cosmic/40 transition-all"
          >
            {user?.image ? (
              <Image
                src={user.image}
                alt={user.name ?? "User"}
                width={28}
                height={28}
                className="rounded-full"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-navy-panel flex items-center justify-center text-sm font-bold text-blue-bright">
                {(user?.name ?? "?")[0]}
              </div>
            )}
            <div className="hidden sm:block text-left">
              <div className="text-sm font-semibold text-white leading-tight">{user?.name ?? "User"}</div>
              {isOwner && (
                <div className="flex items-center gap-1 text-[10px] text-orange-warn">
                  <Shield className="w-2.5 h-2.5" />
                  Owner
                </div>
              )}
            </div>
            <ChevronDown className={cn(
              "w-4 h-4 text-silver-muted transition-transform",
              userMenuOpen && "rotate-180"
            )} />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-44 glass-card py-1 z-50 animate-fade-in">
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-silver-muted hover:text-red-danger hover:bg-red-danger/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
