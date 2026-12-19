import type { Metadata } from "next";
import { ColorExplorer } from "@/components/ColorExplorer";
import { toVariants } from "@/lib/catalog";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Explorar cores",
  description: "Gire a Roda de cores da Cortez e veja a camiseta mudar de cor na hora. Ao lado, a mais parecida que temos na loja.",
};

export default async function ExplorePage() {
  const variants = toVariants(await getProducts());
  return (
    <>
      <section className="page-x pt-8 pb-16 lg:pt-12 lg:pb-24">
        <ColorExplorer
          variants={variants}
          intro={
            <>
              <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">Experiência Cortez</p>
              <h1 className="mt-2 font-display text-[44px] leading-[.95] font-semibold sm:text-[56px]">Encontre sua cor.</h1>
              <p className="mt-3 max-w-lg text-[17px] text-cinza">
                Gire a roda e veja a camiseta em qualquer tom. Ao lado, a mais parecida que temos na loja, pronta para levar.
              </p>
            </>
          }
        />
      </section>

      <section className="border-t border-line bg-pedra/40">
        <div className="page-x py-14 lg:py-20">
          <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">Em breve</p>
          <h2 className="mt-2 font-display text-[36px] leading-none font-semibold lg:text-[48px]">Prove com a sua foto.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["1 · Envie uma foto", "De frente, da cintura para cima, com boa luz."],
              ["2 · Vista a Cortez", "A camiseta aparece em você. Girar a roda troca a cor na hora."],
              ["Sua foto, suas regras", "Usada só no provador e apagada quando você quiser."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-[2px] border border-line bg-card p-5">
                <p className="text-[13px] font-bold tracking-[.12em] text-bronze uppercase">{t}</p>
                <p className="mt-2 text-cinza">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
