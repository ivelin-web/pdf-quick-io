import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    // Disable canvas and encoding modules for PDF.js compatibility
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;
    
    return config;
  }
};

export default nextConfig;
