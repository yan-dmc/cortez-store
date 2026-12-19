import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactButtons } from "@/components/ContactButtons";
import { ProductDetails } from "@/components/ProductDetails";
import { getProductBySlug, getProducts } from "@/lib/products";

// Gera as páginas de cada camiseta no momento do build (mais rápidas).
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/camisetas/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  return { title: product?.name ?? "Camiseta" };
}

export default async function ProductPage(props: PageProps<"/camisetas/[slug]">) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <ProductDetails product={product} />
      <div className="mt-16 border-t border-line pt-8">
        <p className="mb-4 text-sm text-cream/70">Dúvidas sobre tamanho ou entrega?</p>
        <ContactButtons message={`Olá! Tenho uma dúvida sobre a camiseta ${product.name}.`} />
      </div>
    </section>
  );
}
