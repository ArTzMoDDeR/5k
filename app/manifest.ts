import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "5K - Jeu de Dés",
    short_name: "5K",
    description: "Application pour compter les points du jeu de dés 5K",
    start_url: "/",
    display: "standalone",
    background_color: "#22c55e",
    theme_color: "#22c55e",
    orientation: "portrait",
    icons: [
      {
        src: "/5k-logo.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "/5k-logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  }
}
