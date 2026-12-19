import type { Metadata } from "next";
import { TryOn } from "@/components/TryOn";
import { getProducts, toVariants } from "@/lib/products";

export const metadata: Metadata = {
  title: "Provador da Roda",
  description: "Gire a roda e veja a camiseta Cortez mudar de cor em tempo real.",
};

export default async function TryOnPage() {
  const variants = toVariants(await getProducts());
  return (
    <>
      <section className="page-x pt-8 pb-20 lg:pt-10">
        <TryOn
          variants={variants}
          intro={
            <>
              <p className="text-[13px] font-bold tracking-[.2em] text-bronze uppercase">Provador da Roda</p>
              <h1 className="mt-3 font-display text-[48px] leading-[.95] font-semibold sm:text-[60px]">
                Gire a roda. Veja vestida.
              </h1>
              <p className="mt-4 max-w-xl text-lg text-cinza">
                A Cortez lisa muda de cor na hora, enquanto você arrasta. Ao lado, a cor mais parecida que a loja tem.
              </p>
            </>
          }
        />
      </section>

      <section className="border-t border-line">
        <div className="page-x py-20">
          <h2 className="font-display text-[44px] leading-none font-semibold lg:text-[56px]">Em breve: com a sua foto</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ["1 · Envie sua foto", "De frente, da cintura para cima, com boa luz."],
              ["2 · A Cortez veste você", "A IA veste a camiseta lisa em você uma única vez. Depois, girar a roda só repinta a camiseta, na hora."],
              ["Sua foto, suas regras", "A foto é usada só para o provador e pode ser apagada quando você quiser."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-[2px] border border-line bg-card p-6">
                <div className="text-[13px] font-bold tracking-[.12em] text-bronze uppercase">{t}</div>
                <p className="mt-3 text-cinza">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[13px] text-cinza">A pessoa no provador é uma ilustração.</p>
        </div>
      </section>
    </>
  );
}
