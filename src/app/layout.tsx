import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, Lalezar } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-fraunces",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ui",
});

const lalezar = Lalezar({
  subsets: ["arabic", "latin"],
  weight: ["400"],
  variable: "--font-lalezar",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Laqta – Ahmed Hemdan | Performance Video Ad Editor",
    template: "%s | Laqta – Ahmed Hemdan",
  },
  description:
    "Video ad editing by Ahmed Hemdan for brands that need attention in the first three seconds.",
  keywords: [
    "video ad editor",
    "performance creative",
    "DTC ad editing",
    "short form video editor",
    "Ahmed Hemdan",
    "Laqta",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Laqta – Ahmed Hemdan",
    title: "Laqta – Ahmed Hemdan | Ads that stop the scroll",
    description:
      "Video ad editing by Ahmed Hemdan for brands that need attention in the first three seconds.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Laqta – Ahmed Hemdan | Ads that stop the scroll",
    description:
      "Video ad editing by Ahmed Hemdan for brands that need attention in the first three seconds.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F3E9DC",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${dmSans.variable} ${lalezar.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
