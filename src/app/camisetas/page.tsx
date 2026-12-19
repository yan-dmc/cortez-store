import type { Metadata } from "next";
import { ProductGrid } from "@/components/ProductGrid";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Camisetas" };

export default async function CatalogPage() {
  const products = await getProducts();
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="mb-8 font-display text-5xl text-cream">Todas as camisetas</h1>
      <ProductGrid products={products} />
    </section>
  );
}
