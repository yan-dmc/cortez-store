import type { Metadata } from "next";
import { CartView } from "@/components/CartView";

export const metadata: Metadata = { title: "Sacola" };

export default function CartPage() {
  return (
    <section className="page-x py-12">
      <h1 className="mb-8 font-display text-[56px] leading-none font-semibold lg:text-[72px]">Sacola</h1>
      <CartView />
    </section>
  );
}
