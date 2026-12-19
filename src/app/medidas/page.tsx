import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "Guia de medidas" };

export default async function SizeGuidePage() {
  const products = await getProducts();
  // Uma tabela por caimento, usando a primeira camiseta de cada.
  const byFit = (["regular", "oversized"] as const)
    .map((fit) => products.find((p) => p.fit === fit))
    .filter((p) => p !== undefined);

  return (
    <>
      <section className="page-x pt-12 pb-10">
        <h1 className="font-display text-[56px] leading-none font-semibold lg:text-[80px]">Guia de medidas</h1>
        <p className="mt-3 max-w-xl text-lg text-cinza">
          Regular veste mais rente ao corpo. Oversized é mais larga e um pouco mais comprida, com o ombro caído.
        </p>
      </section>
      <section className="page-x grid gap-8 pb-16 md:grid-cols-2">
        {byFit.map((p) => (
          <div key={p.fit} className="rounded-[2px] border border-line bg-card p-6">
            <h2 className="font-display text-[36px] font-semibold">{p.fit === "regular" ? "Regular" : "Oversized"}</h2>
            <table className="mt-4 w-full text-left">
              <thead className="text-[15px] text-cinza">
                <tr className="border-b border-line">
                  <th className="py-3 font-medium">Tamanho</th>
                  <th className="py-3 font-medium">Largura (cm)</th>
                  <th className="py-3 font-medium">Comprimento (cm)</th>
                </tr>
              </thead>
              <tbody>
                {p.sizes.filter((s) => p.measurements[s]).map((s) => (
                  <tr key={s} className="border-b border-line last:border-0">
                    <td className="py-3 font-bold">{s}</td>
                    <td className="py-3">{p.measurements[s].width}</td>
                    <td className="py-3">{p.measurements[s].length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </section>
      <section className="page-x pb-16">
        <h2 className="font-display text-[36px] font-semibold">Como medir</h2>
        <p className="mt-2 max-w-xl text-cinza">
          Estique uma camiseta que você gosta numa mesa. A largura vai de uma axila à outra; o comprimento, do ombro até a barra.
          Na página de cada camiseta, digite a largura da sua e veja qual tamanho fica igual.
        </p>
      </section>
      <section id="trocas" className="page-x scroll-mt-24 pb-12">
        <h2 className="font-display text-[36px] font-semibold">Trocas e devoluções</h2>
        <p className="mt-2 max-w-xl text-cinza">
          Não serviu? Você pode trocar o tamanho na loja física ou pelo WhatsApp. As regras completas de prazo ficam aqui assim que forem definidas.
        </p>
      </section>
      <section id="frete" className="page-x scroll-mt-24 pb-24">
        <h2 className="font-display text-[36px] font-semibold">Frete e prazos</h2>
        <p className="mt-2 max-w-xl text-cinza">
          Retirada na loja é grátis. Para entrega, o valor e o prazo aparecem no pagamento.{" "}
          <a href={whatsappLink("Olá! Tenho uma dúvida sobre frete.")} target="_blank" rel="noopener noreferrer" className="text-bronze underline underline-offset-4">
            Dúvidas no WhatsApp
          </a>
          . <Link href="/camisetas" className="text-bronze underline underline-offset-4">Ver camisetas</Link>
        </p>
      </section>
    </>
  );
}
