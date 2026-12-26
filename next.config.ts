import type { NextConfig } from "next";

const apiBase =
  process.env.API_PROXY_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://grafica-viva.onrender.com");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${apiBase}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
