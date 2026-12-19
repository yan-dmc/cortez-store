// Conversão entre as linhas do Supabase (snake_case) e os tipos do site.
// Fica separada de products.ts porque o painel /admin (no navegador)
// também usa estas funções para ler e salvar.

import type { Collection, FilterToggles, Product, StoreSettings } from "./types";

// Formato das linhas na tabela "products" (supabase/schema.sql).
export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  fit: Product["fit"];
  colors: Product["colors"]; // cada cor pode trazer "photos" (veja types.ts)
  sizes: string[];
  stock: Record<string, number> | null;
  measurements: Product["measurements"] | null;
  popularity: number;
  created_at: string;
  composition: string | null;
  fabric: string | null;
  care: string[] | null;
  fit_note: string | null;
  active?: boolean;
};

export function productFromRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    priceCents: row.price_cents,
    fit: row.fit,
    colors: row.colors ?? [],
    sizes: row.sizes ?? [],
    stock: row.stock ?? Object.fromEntries((row.sizes ?? []).map((s) => [s, 99])),
    measurements: row.measurements ?? {},
    popularity: row.popularity,
    createdAt: row.created_at,
    composition: row.composition ?? "",
    fabric: row.fabric ?? "",
    care: row.care ?? [],
    fitNote: row.fit_note ?? "",
  };
}

// O contrário: o que o painel grava. Sem id e created_at (o banco cria).
export function productToRow(p: Product, active: boolean) {
  return {
    slug: p.slug,
    name: p.name,
    description: p.description,
    price_cents: p.priceCents,
    fit: p.fit,
    colors: p.colors,
    sizes: p.sizes,
    stock: p.stock,
    measurements: p.measurements,
    popularity: p.popularity,
    composition: p.composition,
    fabric: p.fabric,
    care: p.care,
    fit_note: p.fitNote,
    active,
  };
}

export type CollectionRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  cover_url: string;
  position: number;
  active: boolean;
  collection_products?: { product_id: string; position: number }[];
};

export function collectionFromRow(row: CollectionRow): Collection {
  const items = [...(row.collection_products ?? [])].sort((a, b) => a.position - b.position);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    coverUrl: row.cover_url,
    productIds: items.map((i) => i.product_id),
  };
}

export const defaultFilters: FilterToggles = {
  colors: true,
  sizes: true,
  fit: true,
  price: true,
  stock: true,
  collections: true,
};

// Valores usados enquanto o Supabase não está ligado (são os textos de hoje).
export const defaultSettings: StoreSettings = {
  heroImage: process.env.NEXT_PUBLIC_HERO_IMAGE ?? "",
  heroImageMobile: "",
  heroEyebrow: "Cortez · Moda masculina",
  heroTitle: "Escolha a sua armadura.",
  heroSubtitle: "Estilo, presença e identidade.",
  heroProductId: null,
  homeCollectionId: null,
  filters: defaultFilters,
  hiddenColors: [],
  priceSplitCents: 10000,
};

export type SettingsRow = {
  hero_image: string;
  hero_image_mobile: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  hero_product_id: string | null;
  home_collection_id: string | null;
  filters: Partial<FilterToggles> | null;
  hidden_colors: string[] | null;
  price_split_cents: number;
};

export function settingsFromRow(row: SettingsRow | null): StoreSettings {
  if (!row) return defaultSettings;
  return {
    heroImage: row.hero_image || defaultSettings.heroImage,
    heroImageMobile: row.hero_image_mobile ?? "",
    heroEyebrow: row.hero_eyebrow ?? "",
    heroTitle: row.hero_title || defaultSettings.heroTitle,
    heroSubtitle: row.hero_subtitle ?? "",
    heroProductId: row.hero_product_id,
    homeCollectionId: row.home_collection_id,
    filters: { ...defaultFilters, ...(row.filters ?? {}) },
    hiddenColors: row.hidden_colors ?? [],
    priceSplitCents: row.price_split_cents || defaultSettings.priceSplitCents,
  };
}

export function settingsToRow(s: StoreSettings): SettingsRow {
  return {
    hero_image: s.heroImage,
    hero_image_mobile: s.heroImageMobile,
    hero_eyebrow: s.heroEyebrow,
    hero_title: s.heroTitle,
    hero_subtitle: s.heroSubtitle,
    hero_product_id: s.heroProductId,
    home_collection_id: s.homeCollectionId,
    filters: s.filters,
    hidden_colors: s.hiddenColors,
    price_split_cents: s.priceSplitCents,
  };
}

// "Égide Preta" -> "egide-preta": o endereço da página.
export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
