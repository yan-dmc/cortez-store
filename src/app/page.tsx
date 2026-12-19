import Link from "next/link";
import { Hero } from "@/components/Hero";
import { ProductGrid } from "@/components/ProductGrid";
import { getProducts } from "@/lib/products";

export default async function Home() {
  const products = await getProducts();

  return (
    <>
      <Hero />
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-display text-4xl text-cream">Camisetas</h2>
          <Link href="/camisetas" className="text-sm text-cream/70 underline hover:text-cream">
            Ver todas
          </Link>
        </div>
        <ProductGrid products={products} limit={4} />
      </section>
    </>
  );
}
