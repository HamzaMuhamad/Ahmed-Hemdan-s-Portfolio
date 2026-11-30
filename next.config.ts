import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/siteConfig";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  output: "export",
  images: { unoptimized: true },
  basePath: BASE_PATH,
  assetPrefix: BASE_PATH ? `${BASE_PATH}/` : undefined,
  trailingSlash: true,
};

export default nextConfig;
