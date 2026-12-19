// Capa da loja: a frase da marca, o preço de entrada e um só botão.
// Textos, foto e camiseta em destaque vêm do painel (/admin/capa).
// Sem foto de campanha, a imagem é a camiseta num "palco" escuro com luz de cima.

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { policies } from "@/lib/policies";
import type { Product, StoreSettings } from "@/lib/types";
import { ArrowRight } from "./Icons";
import { ShirtRender } from "./ShirtRender";

type Props = { featured: Product; fromCents: number; settings: StoreSettings };

export function Hero({ featured, fromCents, settings }: Props) {
  const heroPhoto = settings.heroImage || settings.heroImageMobile;
  const mobilePhoto = settings.heroImageMobile || settings.heroImage;
  const dark = featured.colors.find((c) => c.name === "Preto") ?? featured.colors[0];

  return (
    <section className="relative grid lg:min-h-[calc(100svh-108px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Imagem: no celular vem primeiro e o texto sobe por cima do degradê. */}
      <div className="relative isolate h-[min(50svh,440px)] overflow-hidden lg:order-2 lg:h-auto">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_16%,rgba(201,162,75,.20),transparent_70%),radial-gradient(95%_85%_at_50%_42%,#2e2a23_0%,#16140f_62%,#0b0a09_100%)]" />
        <div aria-hidden className="absolute top-[7%] left-1/2 aspect-square w-[min(92%,620px)] -translate-x-1/2 rounded-full border border-bronze/20" />
        <div aria-hidden className="absolute top-[7%] left-1/2 h-[min(46%,300px)] w-px -translate-x-1/2 bg-gradient-to-b from-bronze/60 to-transparent" />
        {heroPhoto ? (
          // Duas fotos: a vertical no celular e a horizontal no computador.
          <>
            <Image src={mobilePhoto} alt={`Camiseta ${featured.name} vestida`} fill preload sizes="100vw" className="object-cover lg:hidden" />
            <Image src={heroPhoto} alt={`Camiseta ${featured.name} vestida`} fill sizes="52vw" className="hidden object-cover lg:block" />
          </>
        ) : (
          <div className="absolute inset-x-0 top-[6%] mx-auto w-[min(100%,560px)] lg:top-[10%] lg:w-[min(90%,720px)]">
            <ShirtRender
              color={dark.hex}
              fit={featured.fit}
              view="back"
              backdrop={false}
              preload
              sizes="(min-width: 1024px) 50vw, 100vw"
              label={`Camiseta ${featured.name} ${dark.name}, costas, com o logotipo Cortez`}
            />
          </div>
        )}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-tinta via-tinta/70 to-transparent lg:h-1/4" />
      </div>

      <div className="page-x relative z-10 -mt-24 flex flex-col justify-center pb-10 lg:order-1 lg:mt-0 lg:py-16 lg:pr-12">
        {settings.heroEyebrow && <p className="text-[12.5px] font-bold tracking-[.28em] text-bronze uppercase">{settings.heroEyebrow}</p>}
        <h1 className="mt-3 font-display text-[46px] leading-[.92] font-semibold tracking-[-.015em] sm:text-[72px] xl:text-[96px]">
          {settings.heroTitle}
        </h1>
        {settings.heroSubtitle && (
          <p className="mt-3 max-w-[440px] text-lg leading-normal text-osso/90 lg:mt-6 lg:text-xl">{settings.heroSubtitle}</p>
        )}
        <p className="mt-1 text-[15px] text-cinza">
          A partir de <strong className="font-bold text-osso">{formatPrice(fromCents)}</strong> · {policies.installments}x sem juros
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-10">
          <Link href="/camisetas" className="inline-flex h-14 items-center gap-2.5 rounded-full bg-bronze px-8 text-[17px] font-bold text-tinta hover:brightness-110">
            Explorar coleção <ArrowRight size={20} />
          </Link>
          <Link href={`/camisetas/${featured.slug}`} className="text-[15px] font-medium underline decoration-bronze/70 underline-offset-[6px] hover:text-bronze">
            Ver a {featured.name}
          </Link>
        </div>
      </div>
    </section>
  );
}
