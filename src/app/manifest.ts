import type { MetadataRoute } from "next";

// Manifesto PWA: permite "instalar" o site na tela inicial do celular,
// abrindo como se fosse um aplicativo.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cortez Store",
    short_name: "Cortez",
    description: "Camisetas masculinas com caimento oversized e regular.",
    start_url: "/",
    display: "standalone",
    background_color: "#0e0e0e",
    theme_color: "#0e0e0e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
