// next.config.js
const dev = process.env.NODE_ENV !== "production";

/** @type {import('next').NextConfig} */
module.exports = {
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  async rewrites() {
    // Map our app's /static/* to the correct origin in each env
    return [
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
      // dev Medusa
      { protocol: "http", hostname: "localhost", port: "9000", pathname: "/static/**" },
      // prod Medusa (Render)
      { protocol: "https", hostname: "medical-store-b33q.onrender.com", pathname: "/static/**" },
      // other allowed hosts
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};
