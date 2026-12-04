import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shongi — Caring Senior Companion",
    short_name: "Shongi",
    description:
      "Care that connects. Support that empowers. A warm, accessible daily health, medication, and family companion for older adults.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#F4FAFE",
    theme_color: "#4A9AEF",
    categories: ["health", "lifestyle", "medical"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
    shortcuts: [
      {
        name: "Health & Medications",
        short_name: "Health",
        description: "Check today's medications and wellness score",
        url: "/health",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Connect with Family",
        short_name: "Connect",
        description: "View upcoming family calls and messages",
        url: "/connect",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Talk with Shongi",
        short_name: "Companion",
        description: "Chat with your friendly AI companion",
        url: "/services?tab=companion",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
