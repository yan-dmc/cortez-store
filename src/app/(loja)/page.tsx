import Image from "next/image";
import Link from "next/link";
import { Closeup } from "@/components/Closeup";
import { ColorTeaser } from "@/components/ColorTeaser";
import { Hero } from "@/components/Hero";
import { ArrowRight, InstagramIcon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { TrustBar } from "@/components/TrustBar";
import { bestSellers, lowestPrice, totalStock } from "@/lib/catalog";
import { getCollections, getProducts, getStoreSettings } from "@/lib/products";
import { brightness } from "@/lib/color";
import { site } from "@/lib/site";
import type { Variant } from "@/lib/types";

// A página inicial segue a ordem em que a pessoa decide comprar:
// entra pela estética, deseja a camiseta, descobre a Roda e confia na loja.
export default async function Home() {
  const [products, collections, settings] = await Promise.all([getProducts(), getCollections(), getStoreSettings()]);
  const topSeller = [...products].sort((a, b) => b.popularity - a.popularity)[0];
  // A camiseta da capa é escolhida no painel; sem escolha, a mais vendida.
  const featured = products.find((p) => p.id === settings.heroProductId) ?? topSeller;
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  // Vitrine da página inicial: a coleção escolhida no painel ou as mais vendidas.
  const homeCollection = collections.find((c) => c.id === settings.homeCollectionId);
  const homeProducts = homeCollection
    ? homeCollection.productIds.flatMap((id) => products.filter((p) => p.id === id))
    : [];
  const collection = homeProducts.length ? bestSellers(homeProducts, 4) : bestSellers(products, 4);
  const collectionHref = homeCollection && homeProducts.length ? `/colecoes/${homeCollection.slug}` : "/camisetas";

  // Uma camiseta por cor, para a Roda da vitrine (só cores com estoque).
  const byColor = new Map<string, Variant>();
  for (const p of products) {
    if (totalStock(p) <= 0) continue;
    for (const color of p.colors) if (!byColor.has(color.name)) byColor.set(color.name, { product: p, color });
  }
  // Os detalhes aparecem melhor na cor mais clara da camiseta.
  const showcase = [...featured.colors].sort((a, b) => brightness(b.hex) - brightness(a.hex))[0];

  return (
    <>
      <Hero featured={featured} fromCents={lowestPrice(products)} settings={settings} />
      <TrustBar />

      {/* Conheça a coleção */}
      <section className="page-x py-16 lg:py-24">
        <div className="mb-8 flex items-end justify-between gap-4 lg:mb-10">
          <div>
            <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">
              {homeProducts.length ? "Coleção" : "Mais vendidas"}
            </p>
            <h2 className="mt-2 font-display text-[40px] leading-none font-semibold lg:text-[56px]">
              {homeProducts.length ? homeCollection!.name : "Conheça a coleção"}
            </h2>
          </div>
          <Link href={collectionHref} className="hidden shrink-0 items-center gap-2 font-medium text-bronze hover:underline sm:inline-flex">
            Ver todas <ArrowRight size={18} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
          {collection.map((v, i) => (
            <ProductCard
              key={`${v.product.id}-${v.color.name}`}
              variant={v}
              badge={v.product.id === newest.id ? "Novo" : undefined}
              preload={i < 2}
            />
          ))}
        </div>
        <Link
          href={collectionHref}
          className="mt-10 flex h-14 w-full items-center justify-center gap-2 rounded-full border border-bronze font-bold text-bronze hover:bg-bronze hover:text-tinta sm:mx-auto sm:w-fit sm:px-10"
        >
          {homeProducts.length ? `Ver a coleção ${homeCollection!.name}` : "Ver todas as camisetas"}
        </Link>
      </section>

      {/* Coleções montadas no painel (só aparece quando existe alguma) */}
      {collections.length > 0 && (
        <section className="border-t border-line">
          <div className="page-x py-16 lg:py-24">
            <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">Coleções</p>
            <h2 className="mt-2 font-display text-[40px] leading-none font-semibold lg:text-[56px]">Escolha pela história</h2>
            <div className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
              {collections.map((c) => {
                const first = products.find((p) => c.productIds.includes(p.id));
                return (
                  <Link key={c.id} href={`/colecoes/${c.slug}`} className="group block w-[78%] shrink-0 snap-start sm:w-auto">
                    <div className="relative overflow-hidden rounded-[2px] ring-bronze/70 transition group-hover:ring-1">
                      {c.coverUrl ? (
                        <div className="relative aspect-[4/5] bg-pedra">
                          <Image src={c.coverUrl} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 78vw" className="object-cover" />
                        </div>
                      ) : first ? (
                        <ProductImage product={first} color={first.colors[0]} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 78vw" decorative />
                      ) : (
                        <div className="aspect-[4/5] studio" />
                      )}
                    </div>
                    <h3 className="mt-4 font-display text-[28px] leading-none font-semibold group-hover:text-bronze">{c.name}</h3>
                    {c.description && <p className="mt-1.5 line-clamp-2 text-cinza">{c.description}</p>}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* De perto: gola, costura e estampa */}
      <section className="border-t border-line">
        <div className="page-x py-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">De perto</p>
            <h2 className="mt-2 font-display text-[40px] leading-none font-semibold lg:text-[56px]">O acabamento aparece.</h2>
            <p className="mt-4 text-lg text-cinza">
              {featured.composition && featured.fabric
                ? `${featured.composition}, ${featured.fabric.charAt(0).toLowerCase() + featured.fabric.slice(1)}. `
                : ""}
              Veja cada detalhe antes de escolher o tamanho.
            </p>
          </div>
          <div className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0">
            {[
              { title: "Gola em ribana", text: "Ribana canelada que acompanha o pescoço.", focus: [50, 33] as const, zoom: 2.4 },
              { title: "Costura dupla", text: "Pesponto duplo nas mangas e na barra.", focus: [16, 36] as const, zoom: 2.2 },
              { title: "O capacete no peito", text: "A marca Cortez, discreta, do lado do coração.", focus: [59, 37] as const, zoom: 2.6 },
            ].map((d) => (
              <figure key={d.title} className="w-[78%] shrink-0 snap-start sm:w-auto">
                <Closeup
                  color={showcase.hex}
                  fit={featured.fit}
                  focus={d.focus}
                  zoom={d.zoom}
                  sizes="(min-width: 1280px) 400px, (min-width: 640px) 31vw, 78vw"
                  label={`${d.title} da camiseta ${featured.name}`}
                  className="rounded-[2px]"
                />
                <figcaption className="mt-4">
                  <span className="block text-lg font-bold">{d.title}</span>
                  <span className="mt-0.5 block text-cinza">{d.text}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Experiência Cortez: a Roda entra aqui, depois dos produtos */}
      <section className="border-t border-line bg-pedra/40">
        <div className="page-x grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div>
            <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">Experiência Cortez</p>
            <h2 className="mt-2 font-display text-[44px] leading-none font-semibold lg:text-[64px]">Encontre sua cor.</h2>
            <p className="mt-4 max-w-md text-lg text-cinza">
              Toque numa cor e veja a camiseta mudar na hora. Na Roda completa, você gira entre milhares de tons e a loja mostra a peça mais
              parecida que temos.
            </p>
            <Link href="/explorar" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full border border-bronze px-6 font-bold text-bronze hover:bg-bronze hover:text-tinta">
              Explorar a roda <ArrowRight size={18} />
            </Link>
          </div>
          <ColorTeaser variants={[...byColor.values()]} />
        </div>
      </section>

      {/* A identidade Cortez */}
      <section className="border-t border-line">
        <div className="page-x grid items-center gap-10 py-16 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1fr)] lg:gap-16 lg:py-24">
          <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[2px] bg-[radial-gradient(60%_70%_at_50%_45%,#2a261f,#0f0e0c)] lg:aspect-square">
            <Image src="/brand/capacete-dourado.png" alt="" width={148} height={160} className="w-[34%] opacity-90 drop-shadow-[0_20px_40px_rgba(0,0,0,.6)]" />
            <span aria-hidden className="absolute inset-[9%] rounded-full border border-bronze/20" />
          </div>
          <div>
            <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">A identidade Cortez</p>
            <h2 className="mt-2 font-display text-[44px] leading-[.95] font-semibold lg:text-[64px]">Vestir é se apresentar.</h2>
            <p className="mt-5 max-w-lg text-lg text-cinza">
              Cada camiseta leva o nome de uma peça do exército espartano: Hoplita, o soldado; Falange, a formação; Égide, o escudo. A ideia é
              simples: o que você veste chega antes de você.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/sobre" className="inline-flex h-12 items-center gap-2 rounded-full bg-bronze px-6 font-bold text-tinta hover:brightness-110">
                Conheça a marca
              </Link>
              <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium hover:text-bronze">
                <InstagramIcon size={20} /> {site.instagramHandle}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
