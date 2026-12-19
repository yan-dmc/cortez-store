import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight } from "@/components/Icons";
import { CARD_SIZES, ProductCard } from "@/components/ProductCard";
import { ProductSkeleton } from "@/components/ProductSkeleton";
import { ProductView } from "@/components/ProductView";
import { bestSellers, totalStock } from "@/lib/catalog";
import { getProductBySlug, getProducts } from "@/lib/products";

// Gera as páginas de cada camiseta no momento do build (mais rápidas).
export async function generateStaticParams() {
  const products = await getProducts();
  // O build precisa de ao menos um endereço (banco ainda vazio = só o "não encontrado").
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "camiseta" }];
}

export async function generateMetadata(props: PageProps<"/camisetas/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Camiseta" };
  const photo = product.colors.find((c) => c.photos?.front)?.photos?.front;
  return {
    title: `${product.name} · Camiseta ${product.fit === "oversized" ? "oversized" : "regular"}`,
    description: product.description,
    openGraph: photo ? { images: [photo] } : undefined,
  };
}

// O endereço (/camisetas/hoplita) só é lido dentro do <Suspense>: assim o
// "esqueleto" da página é o mesmo para todas as camisetas e pode ser baixado
// antes do clique. Com o produto já em cache, a troca é quase instantânea.
export default function ProductPage(props: PageProps<"/camisetas/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}

async function ProductContent({ params }: Pick<PageProps<"/camisetas/[slug]">, "params">) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const topSeller = [...products].sort((a, b) => b.popularity - a.popularity)[0];
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const badge = product.id === topSeller?.id ? "Mais vendida" : product.id === newest?.id ? "Novidade" : undefined;
  const related = bestSellers(products.filter((p) => p.id !== product.id), 4);

  // Dados estruturados (schema.org): ajudam o Google a mostrar preço e estoque.
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const photos = product.colors.flatMap((c) => (c.photos?.front ? [c.photos.front] : []));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Camiseta ${product.name}`,
    description: product.description,
    brand: { "@type": "Brand", name: "Cortez" },
    material: product.composition,
    ...(photos.length && siteUrl ? { image: photos.map((p) => new URL(p, siteUrl).toString()) } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "BRL",
      price: (product.priceCents / 100).toFixed(2),
      availability: totalStock(product) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      ...(siteUrl ? { url: `${siteUrl}/camisetas/${product.slug}` } : {}),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductView product={product} badge={badge} />

      {related.length > 0 && (
        <section className="border-t border-line">
          <div className="page-x py-14 lg:py-20">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-[34px] leading-none font-semibold lg:text-[44px]">Você também pode gostar</h2>
              <Link href="/camisetas" className="hidden shrink-0 items-center gap-1.5 font-medium text-bronze hover:underline sm:flex">
                Ver todas <ArrowRight size={18} />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-4">
              {related.map((v) => (
                <ProductCard key={`${v.product.id}-${v.color.name}`} variant={v} sizes={CARD_SIZES} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
