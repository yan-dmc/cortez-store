import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, InstagramIcon } from "@/components/Icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre a Cortez",
  description: "Cortez Store: camisetas masculinas com presença e identidade. Conheça a marca e o que cada peça representa.",
};

const names = [
  ["Hoplita", "O soldado da linha de frente. A nossa oversized, de malha encorpada."],
  ["Falange", "A formação que avança junta. A camiseta regular, de todo dia."],
  ["Égide", "O escudo. A malha mais pesada da coleção."],
];

const principles = [
  ["Poucas peças, bem feitas", "Algodão penteado, gola em ribana e costura dupla. Preferimos uma coleção curta a uma prateleira cheia."],
  ["Cores com propósito", "Cada cor entra na coleção para combinar com o resto do guarda-roupa, não para encher a vitrine."],
  ["Sem letra miúda", "Frete e prazo antes de pagar, troca fácil e atendimento de verdade no WhatsApp."],
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_75%_40%,rgba(201,162,75,.16),transparent_70%)]" />
        <div className="page-x relative grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_.9fr] lg:py-24">
          <div>
            <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">A identidade Cortez</p>
            <h1 className="mt-3 font-display text-[48px] leading-[.95] font-semibold sm:text-[64px] lg:text-[80px]">Vestir é se apresentar.</h1>
            <p className="mt-5 max-w-xl text-lg text-osso/90">
              A Cortez faz camisetas masculinas para quem entende que a primeira impressão começa antes de qualquer palavra. A inspiração vem
              de Esparta: disciplina, presença e nenhum excesso.
            </p>
            <p className="mt-4 max-w-xl text-lg text-cinza">Por isso o nosso convite é simples: escolha a sua armadura.</p>
          </div>
          <div className="mx-auto w-full max-w-[360px]">
            <div className="relative grid aspect-square place-items-center rounded-full border border-bronze/30">
              <div aria-hidden className="absolute inset-[9%] rounded-full border border-bronze/15" />
              <Image src="/brand/capacete-dourado.png" alt="Capacete espartano, símbolo da Cortez" width={148} height={160} className="w-[40%] max-w-[150px]" />
            </div>
          </div>
        </div>
      </section>

      <section className="page-x py-16 lg:py-20">
        <h2 className="font-display text-[36px] leading-none font-semibold lg:text-[48px]">Cada nome tem um porquê</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {names.map(([n, d]) => (
            <div key={n} className="rounded-[2px] border border-line bg-card p-6">
              <p className="font-display text-[34px] leading-none font-semibold text-bronze">{n}</p>
              <p className="mt-3 text-cinza">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-pedra/40">
        <div className="page-x grid gap-8 py-16 md:grid-cols-3 lg:py-20">
          {principles.map(([t, d]) => (
            <div key={t}>
              <span aria-hidden className="block size-2.5 rotate-45 bg-bronze" />
              <h3 className="mt-4 text-xl font-bold">{t}</h3>
              <p className="mt-2 text-cinza">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page-x flex flex-col items-start gap-5 py-16 sm:flex-row sm:items-center sm:justify-between lg:py-20">
        <h2 className="font-display text-[36px] leading-none font-semibold lg:text-[48px]">Pronto para escolher a sua?</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/camisetas" className="inline-flex h-14 items-center gap-2 rounded-full bg-bronze px-8 font-bold text-tinta hover:brightness-110">
            Ver a coleção <ArrowRight size={20} />
          </Link>
          <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center gap-2 rounded-full border border-borda px-6 font-medium hover:border-bronze">
            <InstagramIcon size={20} /> {site.instagramHandle}
          </a>
        </div>
      </section>
    </>
  );
}
