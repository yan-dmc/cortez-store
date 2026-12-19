import type { NextConfig } from "next";

// Fotos dos produtos guardadas no Supabase Storage (bucket público).
// Só o projeto configurado no .env pode servir imagens pelo site.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: supabaseUrl ? [new URL(`${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/**`)] : [],
  },
  async redirects() {
    return [
      // O antigo "Provador da Roda" agora é a página Explorar.
      { source: "/provador", destination: "/explorar", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
