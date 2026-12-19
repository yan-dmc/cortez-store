import type { Measurements, Product } from "./types";

// Produtos de EXEMPLO. A loja ainda não tem estoque, então nomes, preços,
// cores, medidas e tecidos são provisórios. Quando o Supabase estiver
// configurado, os produtos reais vêm do banco (veja src/lib/products.ts).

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

const care = [
  "Lave do avesso, em água fria",
  "Não use alvejante",
  "Seque à sombra, sem secadora",
  "Passe do avesso, sem ferro sobre a estampa",
];

export const sampleProducts: Product[] = [
  {
    id: "exemplo-hoplita",
    slug: "hoplita",
    name: "Hoplita",
    description:
      "A oversized da Cortez. Malha encorpada que não marca o corpo, ombro caído e o capacete no peito. Nas costas, o logotipo grande.",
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
    composition: "100% algodão",
    fabric: "Malha penteada fio 30.1, 200 g/m²",
    care,
    fitNote: "Oversized: ombro caído, corpo largo e um pouco mais comprido. Para ficar menos solta, escolha um tamanho abaixo do seu.",
  },
  {
    id: "exemplo-falange",
    slug: "falange",
    name: "Falange",
    description:
      "A camiseta de todo dia. Corte regular, malha leve que respira e o capacete discreto no peito.",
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
    composition: "100% algodão",
    fabric: "Malha penteada fio 30.1, 165 g/m²",
    care,
    fitNote: "Regular: veste rente ao corpo, sem apertar. Escolha o seu tamanho de sempre.",
  },
  {
    id: "exemplo-egide",
    slug: "egide",
    name: "Égide",
    description:
      "Oversized de malha pesada, em tons quentes. Estrutura de moletom leve, caimento reto e o capacete no peito.",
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
    composition: "100% algodão",
    fabric: "Malha penteada fio 24.1, 240 g/m²",
    care,
    fitNote: "Oversized: ombro caído e corpo largo. Malha pesada, que mantém a forma. Na dúvida entre dois tamanhos, fique com o menor.",
  },
];
