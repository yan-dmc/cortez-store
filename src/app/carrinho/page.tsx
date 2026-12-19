import type { Metadata } from "next";
import { CartView } from "@/components/CartView";

export const metadata: Metadata = { title: "Sacola" };

export default function CartPage() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="mb-8 font-display text-5xl text-cream">Sacola</h1>
      <CartView />
    </section>
  );
}
