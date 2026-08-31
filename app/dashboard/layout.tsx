import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import FooterStatusBar from "@/components/layout/FooterStatusBar";
import SessionProvider from "@/components/shared/SessionProvider";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ guildId?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/");

  const { guildId } = await params;

  const guild = guildId
    ? { id: guildId, name: "Loading…", icon: null }
    : null;

  return (
    <SessionProvider session={session}>
      <div className="flex h-screen overflow-hidden bg-cosmic">
        {guildId && (
          <Sidebar guildId={guildId} />
        )}
        <div className="flex flex-col flex-1 min-w-0">
          <Header
            guild={guild}
            user={session.user ?? null}
            isOwner={false}
          />
          <main className="flex-1 overflow-y-auto relative">
            {children}
          </main>
          <FooterStatusBar />
        </div>
      </div>
    </SessionProvider>
  );
}
