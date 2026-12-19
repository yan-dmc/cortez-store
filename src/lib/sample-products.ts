import type { Measurements, Product } from "./types";

// Produtos de EXEMPLO. A loja ainda não tem estoque, então nomes, preços,
// cores e medidas são provisórios. Quando o Supabase estiver configurado,
// os produtos reais vêm do banco (veja src/lib/products.ts).

const oversized: Measurements = {
  P: { width: 56, length: 70 },
  M: { width: 59, length: 72 },
  G: { width: 62, length: 74 },
  GG: { width: 65, length: 76 },
};

const regular: Measurements = {
  P: { width: 50, length: 68 },
  M: { width: 53, length: 70 },
  G: { width: 56, length: 72 },
  GG: { width: 59, length: 74 },
};

export const sampleProducts: Product[] = [
  {
    id: "exemplo-hoplita",
    slug: "hoplita",
    name: "Hoplita",
    description:
      "Camiseta oversized com o capacete no peito e o logotipo grande nas costas. Produto de exemplo.",
    priceCents: 9990,
    fit: "oversized",
    colors: [
      { name: "Preto", hex: "#16140F" },
      { name: "Osso", hex: "#EFE9DC" },
      { name: "Marinho", hex: "#1B2B5A" },
      { name: "Terracota", hex: "#B5552F" },
    ],
    sizes: ["P", "M", "G", "GG"],
    stock: { P: 8, M: 12, G: 3, GG: 0 },
    measurements: oversized,
    popularity: 98,
    createdAt: "2026-12-10",
  },
  {
    id: "exemplo-falange",
    slug: "falange",
    name: "Falange",
    description:
      "Corte regular, malha leve para o dia a dia, com o capacete discreto no peito. Produto de exemplo.",
    priceCents: 8990,
    fit: "regular",
    colors: [
      { name: "Branco", hex: "#F4F4F0" },
      { name: "Preto", hex: "#16140F" },
      { name: "Cinza", hex: "#8D99AE" },
      { name: "Verde Mata", hex: "#2A6B47" },
      { name: "Azul Cobalto", hex: "#1D4ED8" },
    ],
    sizes: ["P", "M", "G", "GG"],
    stock: { P: 10, M: 10, G: 10, GG: 6 },
    measurements: regular,
    popularity: 86,
    createdAt: "2026-12-15",
  },
  {
    id: "exemplo-egide",
    slug: "egide",
    name: "Égide",
    description:
      "Oversized de malha encorpada, em tons quentes. Produto de exemplo.",
    priceCents: 11990,
    fit: "oversized",
    colors: [
      { name: "Vermelho", hex: "#B3261E" },
      { name: "Mostarda", hex: "#D4A017" },
      { name: "Marrom", hex: "#7F5539" },
      { name: "Preto", hex: "#16140F" },
    ],
    sizes: ["M", "G", "GG"],
    stock: { M: 5, G: 7, GG: 2 },
    measurements: oversized,
    popularity: 74,
    createdAt: "2026-12-18",
  },
];
