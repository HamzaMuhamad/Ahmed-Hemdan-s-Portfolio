const configuredBasePath =
  process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ahmed-Hemdan-s-Portfolio";

export const BASE_PATH = configuredBasePath.replace(/\/+$/, "");

const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  `https://hamzamuhamad.github.io${BASE_PATH}`;
const parsedSiteUrl = new URL(configuredSiteUrl);

export const SITE_BASE_URL =
  `${parsedSiteUrl.origin}${parsedSiteUrl.pathname.replace(/\/+$/, "")}`;

export function withBasePath(path: string): string {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
