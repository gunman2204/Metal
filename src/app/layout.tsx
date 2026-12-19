import type { Metadata } from "next";
import React, { Suspense } from "react";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";
import { SmoothScrollProvider } from "@/motion/SmoothScrollProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { SITE_CONFIG } from "@/config/site";
import { getSiteConfigSetting } from "@/lib/cms";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} | ${SITE_CONFIG.institute}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  keywords: [
    "IIT Kharagpur",
    "Metallurgical Engineering",
    "Materials Engineering",
    "Physical Metallurgy",
    "Additive Manufacturing",
    "High Entropy Alloys",
    "Energy Materials",
    "Electron Microscopy",
  ],
  authors: [{ name: SITE_CONFIG.name }],
  creator: SITE_CONFIG.institute,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_CONFIG.url,
    title: `${SITE_CONFIG.name} | ${SITE_CONFIG.institute}`,
    description: SITE_CONFIG.description,
    siteName: SITE_CONFIG.name,
    images: [
      {
        url: SITE_CONFIG.ogImage,
        width: 1200,
        height: 630,
        alt: SITE_CONFIG.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} | ${SITE_CONFIG.institute}`,
    description: SITE_CONFIG.description,
    images: [SITE_CONFIG.ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteConfig = await getSiteConfigSetting();

  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col justify-between selection:bg-[var(--color-brand-copper)] selection:text-white">
        <SmoothScrollProvider />
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        <Header />
        <div className="flex-1 w-full">{children}</div>
        <Footer siteConfig={siteConfig} />
      </body>
    </html>
  );
}
