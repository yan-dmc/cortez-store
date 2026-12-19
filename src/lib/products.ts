import { cacheLife } from "next/cache";
import { getSupabase } from "./supabase";
import { sampleProducts } from "./sample-products";
import type { Product } from "./types";

// Formato das linhas na tabela "products" do Supabase (supabase/schema.sql).
type ProductRow = {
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
};

function fromRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    priceCents: row.price_cents,
    fit: row.fit,
    colors: row.colors,
    sizes: row.sizes,
    stock: row.stock ?? Object.fromEntries(row.sizes.map((s) => [s, 99])),
    measurements: row.measurements ?? {},
    popularity: row.popularity,
    createdAt: row.created_at,
    composition: row.composition ?? "",
    fabric: row.fabric ?? "",
    care: row.care ?? [],
    fitNote: row.fit_note ?? "",
  };
}

// "use cache" guarda o resultado por um tempo, para não consultar o banco
// a cada visita. cacheLife("hours") renova a lista algumas vezes por dia.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");

  const supabase = getSupabase();
  if (!supabase) return sampleProducts;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true);

  if (error) {
    console.error("Erro ao buscar produtos no Supabase:", error.message);
    return sampleProducts;
  }
  return (data as ProductRow[]).map(fromRow);
}

export async function getProductBySlug(slug: string) {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductById(id: string) {
  const products = await getProducts();
  return products.find((p) => p.id === id) ?? null;
}
