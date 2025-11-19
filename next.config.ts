import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
    remotePatterns: [      
      {
        protocol: "https",
        hostname: "pioneer-alpha-website-django-s3-bucket-new-2.s3.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;

