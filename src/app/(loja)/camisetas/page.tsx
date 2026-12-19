import type { Metadata } from "next";
import { Catalog } from "@/components/Catalog";
import { availableColors, toVariants } from "@/lib/catalog";
import { getCollections, getProducts, getStoreSettings } from "@/lib/products";

export const metadata: Metadata = {
  title: "Camisetas",
  description: "Camisetas masculinas Cortez em modelagem regular e oversized. Frete para todo o Brasil, Pix ou 3x sem juros.",
};

export default async function CatalogPage() {
  const [products, collections, settings] = await Promise.all([getProducts(), getCollections(), getStoreSettings()]);
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  // Só coleções que têm alguma camiseta à venda viram filtro.
  const withProducts = collections.filter((c) => c.productIds.some((id) => products.some((p) => p.id === id)));
  return (
    <Catalog
      variants={toVariants(products)}
      colors={availableColors(products, settings.hiddenColors)}
      newestId={newest?.id}
      filters={settings.filters}
      priceSplitCents={settings.priceSplitCents}
      collections={withProducts}
    />
  );
}
