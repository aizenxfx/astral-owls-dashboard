import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.discordapp.com" },
      { protocol: "https", hostname: "discordapp.com" },
    ],
  },
  serverExternalPackages: ["@prisma/client"],
};

export default nextConfig;
