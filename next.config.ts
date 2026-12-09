import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Bilder sendes med skjemaet. Nettleseren gjør dem mindre først,
      // men grensen må være litt over 4 MB (maks bildestørrelse).
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
