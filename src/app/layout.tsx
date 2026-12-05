import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Plus_Jakarta_Sans,
  Noto_Sans_Bengali,
} from "next/font/google";
import "./globals.css";
import { LaunchSplash } from "@/components/layout/LaunchSplash";
import { PwaProvider } from "@/components/pwa/PwaProvider";
import { ShongiProvider } from "@/lib/store";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const bengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-bengali",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Shongi — Care that connects. Support that empowers.",
    template: "%s · Shongi",
  },
  description:
    "A warm, accessible senior care Progressive Web App for daily wellness, medication reminders, family connection, and AI companionship.",
  applicationName: "Shongi",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Shongi",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#F4FAFE",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable} ${bengali.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <PwaProvider>
          <ShongiProvider>
            <LaunchSplash />
            {children}
          </ShongiProvider>
        </PwaProvider>
      </body>
    </html>
  );
}
