import type { Product } from "./types";

// Produtos de EXEMPLO. A loja ainda não tem estoque, então estes dados
// servem só para montar e testar o site. Quando o Supabase estiver
// configurado, os produtos reais vêm do banco (veja src/lib/products.ts).
export const sampleProducts: Product[] = [
  {
    id: "exemplo-1",
    slug: "classica-preta",
    name: "Clássica",
    description:
      "Camiseta de algodão com caimento oversized e gola reforçada. Produto de exemplo.",
    priceCents: 14990,
    fit: "oversized",
    colors: [
      { name: "Preto", hex: "#141414" },
      { name: "Grafite", hex: "#3d3f42" },
    ],
    sizes: ["P", "M", "G", "GG"],
    popularity: 98,
    createdAt: "2026-12-01",
  },
  {
    id: "exemplo-2",
    slug: "essencial-areia",
    name: "Essencial",
    description:
      "Corte regular, malha leve para o dia a dia. Produto de exemplo.",
    priceCents: 9990,
    fit: "regular",
    colors: [
      { name: "Areia", hex: "#e4d9c4" },
      { name: "Off-white", hex: "#f3efe6" },
    ],
    sizes: ["P", "M", "G", "GG"],
    popularity: 85,
    createdAt: "2026-11-20",
  },
  {
    id: "exemplo-3",
    slug: "estonada-cinza",
    name: "Estonada",
    description:
      "Lavagem estonada que deixa cada peça única, caimento oversized. Produto de exemplo.",
    priceCents: 14990,
    fit: "oversized",
    colors: [{ name: "Cinza estonado", hex: "#6b6e70" }],
    sizes: ["M", "G", "GG"],
    popularity: 72,
    createdAt: "2026-12-10",
  },
  {
    id: "exemplo-4",
    slug: "origem-cafe",
    name: "Origem",
    description:
      "Corte regular em tom terroso, combina com tudo. Produto de exemplo.",
    priceCents: 9990,
    fit: "regular",
    colors: [
      { name: "Café", hex: "#4a3328" },
      { name: "Verde oliva", hex: "#4f5233" },
    ],
    sizes: ["P", "M", "G", "GG"],
    popularity: 64,
    createdAt: "2026-12-15",
  },
];
