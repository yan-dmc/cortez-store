// Tipos compartilhados da loja. Mantê-los num lugar só evita que o
// formato de um "produto" mude em uma página e quebre outra.

export type Fit = "oversized" | "regular";

// Fotos reais de uma cor da camiseta. Enquanto uma foto não existe, o site
// mostra o render da camiseta naquela cor (veja ShirtRender.tsx).
// Use caminhos de /public (ex.: "/fotos/hoplita-preto-frente.jpg") ou
// links do Supabase Storage. Proporção recomendada: 4:5 (ex.: 1600 x 2000).
export type ProductPhotos = {
  front?: string; // a peça de frente, fundo neutro
  back?: string; // a peça de costas
  model?: string; // alguém vestindo a peça
  detail?: string; // gola, costura, tecido ou estampa de perto
};

export type ColorVariant = {
  name: string; // nome mostrado ao cliente, ex.: "Preto"
  hex: string; // cor do render e base da Roda de cores
  photos?: ProductPhotos;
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
  popularity: number; // usado em "mais vendidas"
  createdAt: string; // data ISO, usada em "novidades"
  // Tecido e cuidados: o cliente não pode tocar a peça, então o site conta.
  composition: string; // ex.: "100% algodão"
  fabric: string; // ex.: "Malha penteada fio 30.1, 200 g/m²"
  care: string[]; // instruções de lavagem
  fitNote: string; // como a peça veste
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

// Uma coleção (ex.: "Lançamento"), montada no painel /admin/colecoes.
export type Collection = {
  id: string;
  slug: string; // parte da URL: /colecoes/<slug>
  name: string;
  description: string;
  coverUrl: string; // foto de capa (opcional)
  productIds: string[]; // camisetas da coleção, na ordem escolhida
};

// Quais filtros aparecem na vitrine (/camisetas).
export type FilterToggles = {
  colors: boolean;
  sizes: boolean;
  fit: boolean;
  price: boolean;
  stock: boolean;
  collections: boolean;
};

// Capa e filtros, editados no painel /admin.
export type StoreSettings = {
  heroImage: string;
  heroImageMobile: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroProductId: string | null;
  homeCollectionId: string | null;
  filters: FilterToggles;
  hiddenColors: string[];
  priceSplitCents: number;
};
