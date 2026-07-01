import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  devIndicators: false,
  images: {
    domains: ["https://ajmxojczwjoymbflrzni.supabase.co"],
    remotePatterns: [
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
