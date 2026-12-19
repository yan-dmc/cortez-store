import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Catalog } from "@/components/Catalog";
import { availableColors, toVariants } from "@/lib/catalog";
import { getCollections, getProducts, getStoreSettings } from "@/lib/products";

// Página de uma coleção (ex.: /colecoes/lancamento): a vitrine só com as
// camisetas dela. Bom para divulgar no Instagram. Coleções são criadas no painel.

export async function generateStaticParams() {
  const collections = await getCollections();
  // O build precisa de ao menos um endereço; sem coleções, gera só o "não encontrado".
  return collections.length ? collections.map((c) => ({ slug: c.slug })) : [{ slug: "colecao" }];
}

export async function generateMetadata(props: PageProps<"/colecoes/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const collection = (await getCollections()).find((c) => c.slug === slug);
  if (!collection) return { title: "Coleção" };
  return {
    title: `Coleção ${collection.name}`,
    description: collection.description || `Camisetas da coleção ${collection.name} da Cortez Store.`,
    openGraph: collection.coverUrl ? { images: [collection.coverUrl] } : undefined,
  };
}

export default function CollectionPage(props: PageProps<"/colecoes/[slug]">) {
  return (
    <Suspense fallback={<div className="page-x h-[60svh]" />}>
      <CollectionContent params={props.params} />
    </Suspense>
  );
}

async function CollectionContent({ params }: Pick<PageProps<"/colecoes/[slug]">, "params">) {
  const { slug } = await params;
  const [products, collections, settings] = await Promise.all([getProducts(), getCollections(), getStoreSettings()]);
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();

  // Na ordem escolhida no painel.
  const inCollection = collection.productIds.flatMap((id) => products.filter((p) => p.id === id));
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  return (
    <>
      {collection.coverUrl && (
        <div className="relative h-[min(46svh,420px)] overflow-hidden">
          <Image src={collection.coverUrl} alt={`Coleção ${collection.name}`} fill preload sizes="100vw" className="object-cover" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-tinta to-transparent" />
        </div>
      )}
      <Catalog
        variants={toVariants(inCollection)}
        colors={availableColors(inCollection, settings.hiddenColors)}
        newestId={newest?.id}
        filters={{ ...settings.filters, collections: false }}
        priceSplitCents={settings.priceSplitCents}
        title={collection.name}
        intro={collection.description || undefined}
      />
    </>
  );
}
