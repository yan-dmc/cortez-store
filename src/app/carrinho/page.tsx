import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Sacola" };

export default async function CartPage() {
  // O catálogo vai junto para a sacola conferir preço e estoque atuais.
  const products = await getProducts();
  return (
    <section className="page-x pt-8 pb-16 lg:pt-12">
      <h1 className="mb-8 font-display text-[48px] leading-none font-semibold lg:text-[60px]">Sacola</h1>
      <CartView products={products} />
    </section>
  );
}
