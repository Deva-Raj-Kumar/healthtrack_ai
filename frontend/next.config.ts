import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: false },
      { source: "/dashboard", destination: "/", permanent: false },
      { source: "/symptom-checker", destination: "/", permanent: false },
      { source: "/ai-symptom-checker", destination: "/", permanent: false },
      { source: "/checker", destination: "/", permanent: false },
      { source: "/symptoms", destination: "/", permanent: false },
      { source: "/predict", destination: "/", permanent: false },
      { source: "/predictions", destination: "/history", permanent: false },
      { source: "/disclaimer", destination: "/about", permanent: false },
    ];
  },
};

export default nextConfig;
