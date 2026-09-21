import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  devIndicators: false,
  images: {
    domains: [
      "https://ajmxojczwjoymbflrzni.storage.supabase.co",
      "https://ajmxojczwjoymbflrzni.supabase.co",
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ajmxojczwjoymbflrzni.storage.supabase.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "ajmxojczwjoymbflrzni.supabase.co",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
