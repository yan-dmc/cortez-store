import type { Metadata } from "next";
import { Catalog } from "@/components/Catalog";
import { availableColors, toVariants } from "@/lib/catalog";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Camisetas",
  description: "Camisetas masculinas Cortez em modelagem regular e oversized. Frete para todo o Brasil, Pix ou 3x sem juros.",
};

export default async function CatalogPage() {
  const products = await getProducts();
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  return <Catalog variants={toVariants(products)} colors={availableColors(products)} newestId={newest?.id} />;
}
