// Tipos compartilhados da loja. Mantê-los num lugar só evita que o
// formato de um "produto" mude em uma página e quebre outra.

export type Fit = "oversized" | "regular";

export type ColorVariant = {
  name: string; // nome mostrado ao cliente, ex.: "Preto"
  hex: string; // cor do desenho da camiseta e base da Roda de cores
};

// Medidas da peça em centímetros, por tamanho.
export type Measurements = Record<string, { width: number; length: number }>;

export type Product = {
  id: string;
  slug: string; // parte da URL: /camisetas/<slug>
  name: string;
  description: string;
  priceCents: number; // preço em centavos (9990 = R$ 99,90) para evitar erros de arredondamento
  fit: Fit;
  colors: ColorVariant[];
  sizes: string[];
  stock: Record<string, number>; // unidades por tamanho; 0 = esgotado
  measurements: Measurements;
  popularity: number; // usado em "mais populares"
  createdAt: string; // data ISO, usada em "mais recentes"
};

// Uma camiseta numa cor específica. É o que aparece na vitrine e na Roda.
export type Variant = {
  product: Product;
  color: ColorVariant;
};

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  fit: Fit;
  color: string;
  colorHex: string;
  size: string;
  quantity: number;
};
