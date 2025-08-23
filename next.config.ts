// next.config.js
/** @type {import('next').NextConfig} */
const dev = process.env.NODE_ENV !== "production";

const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  async rewrites() {
    return [
      // Medusa static files
      {
        source: "/static/:path*",
        destination: dev
          ? "http://localhost:9000/static/:path*"
          : "https://medical-store-b33q.onrender.com/static/:path*",
      },
    ];
  },

  images: {
    remotePatterns: [
      // 🔹 local Medusa (dev)
      { protocol: "http", hostname: "localhost", port: "9000", pathname: "/static/**" },
      // 🔹 Render Medusa (prod)
      { protocol: "https", hostname: "medical-store-b33q.onrender.com", pathname: "/static/**" },
      // any other sources you use:
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

module.exports = nextConfig;
