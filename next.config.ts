import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "firebase-admin",
    "@google-cloud/firestore",
    "pdf-parse",
    "pdfjs-dist",
    "mammoth",
    "docx",
    "jspdf",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/admission",
        destination: "/dusol-admission",
        permanent: true,
      },
      {
        source: "/du-sol-admission",
        destination: "/dusol-admission",
        permanent: true,
      },
      {
        source: "/du-sol-admission-2026",
        destination: "/dusol-admission",
        permanent: true,
      },
      {
        source: "/courses/mba",
        destination: "/mba",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
