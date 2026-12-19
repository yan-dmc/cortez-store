import type { MetadataRoute } from "next";

// Manifesto PWA: permite "instalar" o site na tela inicial do celular,
// abrindo como se fosse um aplicativo.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cortez Store",
    short_name: "Cortez",
    description: "Camisetas masculinas. Escolha a sua armadura.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0a09",
    theme_color: "#0b0a09",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
