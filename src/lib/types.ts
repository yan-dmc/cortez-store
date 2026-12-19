// Tipos compartilhados da loja. Mantê-los num lugar só evita que o
// formato de um "produto" mude em uma página e quebre outra.

export type Fit = "oversized" | "regular";

export type ColorVariant = {
  name: string; // nome mostrado ao cliente, ex.: "Preto"
  hex: string; // cor usada no desenho da camiseta e, depois, no filtro por cor
};

export type Product = {
  id: string;
  slug: string; // parte da URL: /camisetas/<slug>
  name: string;
  description: string;
  priceCents: number; // preço em centavos (14990 = R$ 149,90) para evitar erros de arredondamento
  fit: Fit;
  colors: ColorVariant[];
  sizes: string[];
  popularity: number; // usado no filtro "mais populares"
  createdAt: string; // data ISO, usada no filtro "mais recentes"
};

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  color: string;
  colorHex: string;
  size: string;
  quantity: number;
};
