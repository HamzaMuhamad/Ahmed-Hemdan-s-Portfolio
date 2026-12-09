import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/siteConfig";

const isGitHubPagesStaticBuild = process.env.NEXT_STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  output: isGitHubPagesStaticBuild ? "export" : undefined,
  images: { unoptimized: true },
  basePath: BASE_PATH,
  assetPrefix: BASE_PATH ? `${BASE_PATH}/` : undefined,
  trailingSlash: true,
};

export default nextConfig;
