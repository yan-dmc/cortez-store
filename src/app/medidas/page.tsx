import type { Metadata } from "next";
import Link from "next/link";
import { ChatIcon } from "@/components/Icons";
import { SizeTable } from "@/components/SizeTable";
import { policies } from "@/lib/policies";
import { getProducts } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Guia de medidas",
  description: "Tabela de medidas das camisetas Cortez, regular e oversized, e como medir a sua camiseta para acertar o tamanho.",
};

export default async function SizeGuidePage() {
  const products = await getProducts();
  // Uma tabela por modelagem, usando a primeira camiseta de cada.
  const byFit = (["regular", "oversized"] as const)
    .map((fit) => products.find((p) => p.fit === fit))
    .filter((p) => p !== undefined);

  return (
    <>
      <section className="page-x pt-10 pb-8 lg:pt-14">
        <h1 className="font-display text-[48px] leading-none font-semibold lg:text-[64px]">Guia de medidas</h1>
        <p className="mt-3 max-w-xl text-lg text-cinza">
          A forma mais segura de acertar: meça uma camiseta sua que veste bem e compare com a tabela.
        </p>
      </section>

      <section className="page-x grid items-center gap-8 pb-14 md:grid-cols-[minmax(0,420px)_1fr] md:gap-12">
        <div className="rounded-[2px] border border-line bg-card p-6">
          <svg viewBox="0 0 400 320" className="w-full" role="img" aria-label="Como medir: largura de uma axila à outra e comprimento do ombro até a barra">
            <path d="M118 36L54 70L22 142L76 160L96 124V292H304V124L324 160L378 142L346 70L282 36Q200 76 118 36Z" fill="#1B1914" stroke="#EFE9DC" strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="96" y1="132" x2="304" y2="132" stroke="#C9A24B" strokeWidth="2.5" />
            <path d="M96 132l12-7v14zM304 132l-12-7v14z" fill="#C9A24B" />
            <text x="200" y="120" textAnchor="middle" fill="#C9A24B" fontSize="17" fontFamily="sans-serif">Largura</text>
            <line x1="150" y1="58" x2="150" y2="292" stroke="#B8B1A1" strokeWidth="2" strokeDasharray="6 6" />
            <path d="M150 58l-7 12h14zM150 292l-7-12h14z" fill="#B8B1A1" />
            <text x="162" y="232" fill="#B8B1A1" fontSize="17" fontFamily="sans-serif">Comprimento</text>
          </svg>
        </div>
        <ol className="space-y-4 text-[17px]">
          <li><strong>1. Estique a camiseta</strong> numa mesa, sem puxar o tecido.</li>
          <li><strong>2. Largura:</strong> meça de uma axila à outra, em linha reta.</li>
          <li><strong>3. Comprimento:</strong> do ponto mais alto do ombro até a barra.</li>
          <li className="text-cinza">Na página de cada camiseta, digite a largura da sua e o site mostra o tamanho mais parecido.</li>
        </ol>
      </section>

      <section className="page-x grid gap-6 pb-14 md:grid-cols-2">
        {byFit.map((p) => (
          <div key={p.fit} className="rounded-[2px] border border-line bg-card p-6">
            <h2 className="font-display text-[34px] leading-none font-semibold">{p.fit === "regular" ? "Regular" : "Oversized"}</h2>
            <p className="mt-2 text-[15px] text-cinza">{p.fitNote}</p>
            <div className="mt-5">
              <SizeTable product={p} />
            </div>
            <Link href={`/camisetas/${p.slug}`} className="mt-4 inline-block text-[15px] text-bronze underline underline-offset-4">
              Ver a {p.name}
            </Link>
          </div>
        ))}
      </section>

      <section className="page-x pb-20">
        <div className="flex flex-col items-start gap-4 rounded-[2px] border border-line bg-pedra p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[17px]">
            Ficou em dúvida entre dois tamanhos? A gente ajuda. E se não servir, você troca em até {policies.exchangeDays} dias.
          </p>
          <a
            href={whatsappLink("Olá! Estou em dúvida sobre o tamanho de uma camiseta.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-bronze px-6 font-bold text-tinta hover:brightness-110"
          >
            <ChatIcon size={20} /> Tirar dúvida
          </a>
        </div>
      </section>
    </>
  );
}
