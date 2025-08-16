// next.config.js
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "http", // Medusa dev server is not using HTTPS
        hostname: "localhost",
        port: "9000",     // your Medusa server port
        pathname: "/static/**", // allow all static assets
      },
    ],
  },
};

export default nextConfig;
