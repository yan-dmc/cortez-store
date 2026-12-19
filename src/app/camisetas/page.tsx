import type { Metadata } from "next";
import { Catalog } from "@/components/Catalog";
import { getProducts, toVariants } from "@/lib/products";

export const metadata: Metadata = { title: "Camisetas" };

export default async function CatalogPage() {
  const variants = toVariants(await getProducts());
  return (
    <>
      <section className="page-x pt-12 pb-10">
        <h1 className="font-display text-[56px] leading-none font-semibold lg:text-[80px]">Camisetas</h1>
        <p className="mt-3 text-lg text-cinza">{variants.length} peças. Escolha uma cor na Roda e veja tudo se reorganizar.</p>
      </section>
      <Catalog variants={variants} />
    </>
  );
}
