import type { NextConfig } from "next";

const nextConfig = {
  experimental: {
    serverActions: { allowedOrigins: ["*"] }
  }
}

export default nextConfig;
