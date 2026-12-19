import { cacheLife, cacheTag } from "next/cache";
import { getSupabase } from "./supabase";
import { sampleProducts } from "./sample-products";
import {
  collectionFromRow,
  defaultSettings,
  productFromRow,
  settingsFromRow,
  type CollectionRow,
  type ProductRow,
  type SettingsRow,
} from "./rows";
import type { Collection, Product, StoreSettings } from "./types";

// Etiqueta do cache da loja. Quando você salva algo no painel /admin,
// o site chama /api/admin/publicar, que apaga o cache com esta etiqueta:
// a próxima visita já busca os dados novos no banco.
export const STORE_TAG = "loja";

// "use cache" guarda o resultado para não consultar o banco a cada visita.
// cacheLife("hours") ainda renova sozinho algumas vezes por dia, caso
// alguém altere o banco direto pelo Supabase.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(STORE_TAG);

  const supabase = getSupabase();
  if (!supabase) return sampleProducts;

  const { data, error } = await supabase.from("products").select("*").eq("active", true);

  if (error) {
    console.error("Erro ao buscar produtos no Supabase:", error.message);
    return sampleProducts;
  }
  // Banco ainda vazio (nenhuma camiseta à venda): mostra as de exemplo,
  // para a loja nunca abrir sem produtos. Some ao cadastrar a primeira.
  if (!data.length) return sampleProducts;
  return (data as ProductRow[]).map(productFromRow);
}

export async function getProductBySlug(slug: string) {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductById(id: string) {
  const products = await getProducts();
  return products.find((p) => p.id === id) ?? null;
}

// Coleções ativas, na ordem do painel.
export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(STORE_TAG);

  const supabase = getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("collections")
    .select("*, collection_products(product_id, position)")
    .eq("active", true)
    .order("position");

  if (error) {
    console.error("Erro ao buscar coleções no Supabase:", error.message);
    return [];
  }
  return (data as CollectionRow[]).map(collectionFromRow);
}

// Capa e filtros da loja.
export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(STORE_TAG);

  const supabase = getSupabase();
  if (!supabase) return defaultSettings;

  const { data, error } = await supabase.from("store_settings").select("*").eq("id", 1).maybeSingle();
  if (error) {
    console.error("Erro ao buscar a configuração da loja:", error.message);
    return defaultSettings;
  }
  return settingsFromRow(data as SettingsRow | null);
}
