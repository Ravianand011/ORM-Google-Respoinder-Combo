import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/login",
        destination: "https://app.replyiq.click/login",
        permanent: true,
      },
      {
        source: "/reset-password",
        destination: "https://app.replyiq.click/reset-password",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
