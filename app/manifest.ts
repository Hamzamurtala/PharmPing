import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PharmPing — Real-Time Pharmacy Stock Locator",
    short_name: "PharmPing",
    description:
      "Broadcast scarce medication requests to nearby verified pharmacies and lock pickup holds in real time.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6FAF8",
    theme_color: "#00685D",
    orientation: "portrait-primary",
    categories: ["medical", "health", "utilities"],
    icons: [
      {
        src: "/images/medping-icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/medping-icon.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
