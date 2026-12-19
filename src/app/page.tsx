import Link from "next/link";
import { Hero } from "@/components/Hero";
import { HomeWheel } from "@/components/HomeWheel";
import { ProductCard } from "@/components/ProductCard";
import { Shirt, ShirtOnMannequin } from "@/components/Shirt";
import { getProducts, toVariants } from "@/lib/products";
import { mapsLink, site, whatsappLink } from "@/lib/site";

export default async function Home() {
  const products = await getProducts();
  const variants = toVariants(products);
  // As 4 mais populares, alternando camisetas e cores.
  const popular = [...products]
    .sort((a, b) => b.popularity - a.popularity)
    .flatMap((p) => p.colors.slice(0, 2).map((color) => ({ product: p, color })))
    .slice(0, 4);

  return (
    <>
      <Hero />

      {/* Frente. Verso. No corpo. */}
      <section className="border-t border-line">
        <div className="page-x py-24">
          <h2 className="font-display text-[44px] leading-none font-semibold lg:text-[64px]">Frente. Verso. No corpo.</h2>
          <p className="mt-4 max-w-[560px] text-lg text-cinza">Toda camiseta aparece nos três ângulos antes de você escolher o tamanho.</p>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              ["Frente", "O capacete discreto no peito.", <Shirt key="f" color="#16140F" className="w-[78%] drop-shadow-[0_20px_20px_rgba(0,0,0,.6)]" label="Camiseta preta, frente" />],
              ["Verso", "A estampa grande, como ela é.", <Shirt key="v" color="#16140F" view="back" className="w-[78%] drop-shadow-[0_20px_20px_rgba(0,0,0,.6)]" label="Camiseta preta, verso" />],
              ["No corpo", "Como a peça cai, no manequim e no Provador.", <ShirtOnMannequin key="c" color="#16140F" className="h-[88%]" label="Camiseta preta no manequim" />],
            ].map(([title, desc, art]) => (
              <div key={title as string}>
                <div className="grid h-[380px] place-items-center rounded-[2px] border border-line bg-card lg:h-[480px]">{art}</div>
                <h3 className="mt-5 font-display text-[32px] font-semibold">{title}</h3>
                <p className="mt-1 text-cinza">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HomeWheel variants={variants} />

      {/* Vitrine curta */}
      <section className="border-t border-line">
        <div className="page-x py-24">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="font-display text-[44px] leading-none font-semibold lg:text-[64px]">Mais vestidas</h2>
            <Link href="/camisetas" className="text-bronze underline underline-offset-4">Ver todas</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {popular.map((v) => (
              <ProductCard key={`${v.product.id}-${v.color.name}`} variant={v} />
            ))}
          </div>
        </div>
      </section>

      {/* Comprar sem complicação */}
      <section className="border-t border-line">
        <div className="page-x py-20">
          <h2 className="font-display text-[40px] leading-none font-semibold lg:text-[48px]">Comprar sem complicação</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Pix na hora", "Pague com Pix e receba a confirmação na hora. Ou no cartão.", <path key="i" d="M12 3l9 9-9 9-9-9zM8.5 12l3.5-3.5 3.5 3.5-3.5 3.5z" />],
              ["Frete pelo CEP", "Digite o CEP na própria camiseta e veja se entregamos aí antes de pagar.", <path key="i" d="M2 6h12v10H2zM14 10h4l3 3v3h-7M5 17a2 2 0 104 0 2 2 0 00-4 0M15 17a2 2 0 104 0 2 2 0 00-4 0" />],
              ["Retire na loja", "Peça no site e retire na loja física, sem frete.", <path key="i" d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21zM12 7a2.5 2.5 0 100 5 2.5 2.5 0 000-5z" />],
              ["Fale no WhatsApp", "Dúvida de tamanho ou prazo? A conversa abre já com a peça que você estava vendo.", <path key="i" d="M4 20l1.4-4A8 8 0 1112 20a8 8 0 01-3.6-.9z" />],
            ].map(([title, desc, icon]) => (
              <div key={title as string}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C9A24B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {icon}
                </svg>
                <h3 className="mt-3.5 text-xl font-bold">{title}</h3>
                <p className="mt-1.5 leading-normal text-cinza">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Passe na Cortez: a loja física aparece cedo, porque passa confiança */}
      <section id="loja" className="scroll-mt-24 border-t border-line">
        <div className="page-x grid items-center gap-10 py-20 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[44px] leading-none font-semibold lg:text-[64px]">Passe na Cortez</h2>
            <p className="mt-4 max-w-md text-lg text-cinza">
              A loja existe de verdade. Retire seu pedido, troque o tamanho ou venha conhecer as peças de perto.
            </p>
            {site.storeAddress && <p className="mt-4 text-lg">{site.storeAddress}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={mapsLink()} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center rounded-full bg-bronze px-8 font-bold text-tinta hover:brightness-110">
                Como chegar
              </a>
              <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center rounded-full border border-[#5A5348] px-7 font-medium hover:border-bronze">
                Instagram {site.instagramHandle}
              </a>
              <a href={whatsappLink("Olá! Vim pelo site da Cortez Store.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center rounded-full border border-[#5A5348] px-7 font-medium hover:border-bronze">
                WhatsApp
              </a>
            </div>
          </div>
          {/* Espaço reservado para uma foto real da loja, da van ou de clientes. */}
          <div className="grid aspect-[4/3] place-items-center rounded-[2px] border border-dashed border-[#5A5348] bg-card p-8 text-center text-cinza">
            Foto da loja física
          </div>
        </div>
      </section>
    </>
  );
}
