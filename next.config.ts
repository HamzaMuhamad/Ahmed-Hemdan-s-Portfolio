import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  output: "export",                       // builds static files into /out
  images: { unoptimized: true },          // Pages has no image optimizer
  basePath: "/Ahmed-Hemdan-s-Portfolio",  // your repo name
  assetPrefix: "/Ahmed-Hemdan-s-Portfolio/",
  trailingSlash: true,
};

export default nextConfig;
