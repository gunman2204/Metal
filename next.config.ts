import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["motion", "framer-motion", "motion-dom", "motion-utils"],
};

export default nextConfig;
