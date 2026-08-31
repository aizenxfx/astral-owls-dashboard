import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Asᴛʀᴀʟ Oᴡʟs Dashboard",
  description:
    "Official web control panel for Asᴛʀᴀʟ Oᴡʟs — the premium Discord security, moderation, and automation bot.",
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "Asᴛʀᴀʟ Oᴡʟs Dashboard",
    description:
      "Premium Discord bot dashboard — security, antinuke, automod, giveaways & more.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-cosmic stars-bg antialiased">{children}</body>
    </html>
  );
}
