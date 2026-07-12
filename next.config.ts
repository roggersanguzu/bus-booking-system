import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    // Keep Mongoose-heavy route analysis within predictable memory limits on CI/Windows.
    cpus: 4,
  },
};

export default nextConfig;
