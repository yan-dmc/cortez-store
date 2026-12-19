import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/ProductView";
import { getProductBySlug, getProducts } from "@/lib/products";

// Gera as páginas de cada camiseta no momento do build (mais rápidas).
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/camisetas/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  return { title: product?.name ?? "Camiseta", description: product?.description };
}

export default async function ProductPage(props: PageProps<"/camisetas/[slug]">) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  return <ProductView product={product} />;
}
