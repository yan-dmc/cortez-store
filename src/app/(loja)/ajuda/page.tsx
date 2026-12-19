import type { Metadata } from "next";
import Link from "next/link";
import { PaymentBadges } from "@/components/PaymentBadges";
import { ChatIcon, InstagramIcon, MailIcon } from "@/components/Icons";
import { daysText, formatPrice } from "@/lib/format";
import { policies } from "@/lib/policies";
import { shippingTable } from "@/lib/shipping";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ajuda: frete, trocas e pagamento",
  description: "Frete e prazos para todo o Brasil, trocas em até 30 dias, devoluções, formas de pagamento e atendimento da Cortez Store.",
};

// As regras vêm de src/lib/policies.ts e src/lib/shipping.ts: mudou lá,
// muda aqui, no produto, na sacola e no pagamento.
const sections = [
  ["frete", "Frete e prazos"],
  ["trocas", "Trocas e devoluções"],
  ["pagamento", "Pagamento"],
  ["duvidas", "Dúvidas frequentes"],
  ["contato", "Fale com a gente"],
] as const;

export default function HelpPage() {
  const free = policies.freeShippingFromCents;
  const faq: [string, React.ReactNode][] = [
    [
      "Como escolho o tamanho?",
      <>
        Cada camiseta tem a tabela de medidas na própria página. A forma mais segura é medir uma camiseta sua que veste bem e comparar.{" "}
        <Link href="/medidas" className="text-bronze underline underline-offset-4">Ver o guia de medidas</Link>.
      </>,
    ],
    ["Preciso criar conta para comprar?", "Não. Você escolhe as peças, informa o CEP e paga no Mercado Pago. O comprovante chega no seu e-mail."],
    ["Como acompanho meu pedido?", "Quando o pedido é postado, mandamos o código de rastreio. Se quiser saber como ele está, chame no WhatsApp com o número do pedido."],
    [
      "A cor na tela é igual à da peça?",
      `Fica bem perto, mas cada tela mostra as cores de um jeito. Se a cor não for o que você esperava, você pode trocar em até ${policies.exchangeDays} dias${policies.firstExchangeFree ? ", e a primeira troca é por nossa conta" : ""}.`,
    ],
    [
      "Vocês têm loja física?",
      site.pickupAddress
        ? `Somos uma loja online, mas você pode retirar o pedido sem frete em: ${site.pickupAddress}.`
        : "Por enquanto, a Cortez é uma loja online, com entrega para todo o Brasil.",
    ],
    ["Como devo lavar?", "Do avesso, em água fria, sem alvejante e secando à sombra. Assim a malha e a estampa duram muito mais."],
  ];

  return (
    <>
      <section className="page-x pt-10 pb-8 lg:pt-14">
        <p className="text-[12.5px] font-bold tracking-[.24em] text-bronze uppercase">Ajuda</p>
        <h1 className="mt-2 font-display text-[48px] leading-none font-semibold lg:text-[64px]">Como podemos ajudar?</h1>
        <nav aria-label="Assuntos" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="flex h-10 shrink-0 items-center rounded-full border border-borda px-4 text-[14.5px] hover:border-bronze">
              {label}
            </a>
          ))}
        </nav>
      </section>

      <div className="page-x grid max-w-[920px] gap-14 pb-20">
        <section id="frete" className="scroll-mt-28">
          <h2 className="font-display text-[36px] leading-none font-semibold lg:text-[44px]">Frete e prazos</h2>
          <p className="mt-4 text-[17px] text-osso/90">
            Entregamos em todo o Brasil. Depois que o pagamento é aprovado, separamos e postamos em até {policies.dispatchDays} dias úteis.
            {free > 0 && <> Em compras a partir de {formatPrice(free)}, o frete é grátis.</>}
          </p>
          <div className="mt-6 overflow-hidden rounded-[2px] border border-line">
            <table className="w-full text-left text-[15px]">
              <caption className="sr-only">Valor e prazo do frete por região</caption>
              <thead className="bg-pedra text-cinza">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Região</th>
                  <th scope="col" className="px-4 py-3 font-medium">Frete</th>
                  <th scope="col" className="px-4 py-3 font-medium">Prazo total</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(shippingTable).map(([region, row]) => (
                  <tr key={region} className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-bold">{region}</th>
                    <td className="px-4 py-3">{formatPrice(row.priceCents)}</td>
                    <td className="px-4 py-3">{daysText(row.minDays + policies.dispatchDays, row.maxDays + policies.dispatchDays)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[14px] text-cinza">
            O prazo total conta a separação e a viagem, em dias úteis, a partir da aprovação do pagamento. Na página de cada camiseta e na sacola você vê o valor exato para o seu CEP.
          </p>
        </section>

        <section id="trocas" className="scroll-mt-28">
          <h2 className="font-display text-[36px] leading-none font-semibold lg:text-[44px]">Trocas e devoluções</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-[2px] border border-line bg-card p-5">
              <h3 className="font-bold">Troca de tamanho ou cor</h3>
              <p className="mt-2 text-[15px] text-cinza">
                Até {policies.exchangeDays} dias depois de receber. {policies.firstExchangeFree ? "A primeira troca é por nossa conta: mandamos o código de postagem." : ""}
              </p>
            </div>
            <div className="rounded-[2px] border border-line bg-card p-5">
              <h3 className="font-bold">Desistiu da compra?</h3>
              <p className="mt-2 text-[15px] text-cinza">
                Você pode devolver em até {policies.returnDays} dias depois de receber, por qualquer motivo, e recebe de volta o valor pago, incluindo o frete.
              </p>
            </div>
            <div className="rounded-[2px] border border-line bg-card p-5">
              <h3 className="font-bold">Peça com defeito</h3>
              <p className="mt-2 text-[15px] text-cinza">Trocamos ou devolvemos o valor. Avise em até 90 dias depois de receber.</p>
            </div>
          </div>
          <h3 className="mt-8 font-bold">Como pedir</h3>
          <ol className="mt-3 space-y-2 text-[16px] text-osso/90">
            <li>1. Chame a gente no WhatsApp com o número do pedido e o que quer trocar.</li>
            <li>2. Mandamos o código para postar a peça nos Correios.</li>
            <li>3. Quando a peça chega, enviamos a nova ou devolvemos o valor no mesmo meio de pagamento.</li>
          </ol>
          <p className="mt-3 text-[14px] text-cinza">A peça precisa estar sem uso, sem lavar e com a etiqueta.</p>
          <a
            href={whatsappLink("Olá! Quero trocar ou devolver uma peça do meu pedido.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-bronze px-6 font-bold text-tinta hover:brightness-110"
          >
            <ChatIcon size={20} /> Pedir troca no WhatsApp
          </a>
        </section>

        <section id="pagamento" className="scroll-mt-28">
          <h2 className="font-display text-[36px] leading-none font-semibold lg:text-[44px]">Pagamento</h2>
          <ul className="mt-5 space-y-3 text-[16px] text-osso/90">
            <li><strong>Pix:</strong> aprovado na hora, e o pedido já vai para separação.</li>
            <li><strong>Cartão de crédito:</strong> em até {policies.installments}x sem juros.</li>
            <li><strong>Boleto:</strong> leva até 3 dias úteis para compensar.</li>
          </ul>
          <PaymentBadges className="mt-5" />
          <p className="mt-5 text-[15px] text-cinza">
            O pagamento é feito no ambiente do Mercado Pago. Os dados do seu cartão vão direto para eles: a Cortez não vê nem guarda esses dados.
          </p>
        </section>

        <section id="duvidas" className="scroll-mt-28">
          <h2 className="font-display text-[36px] leading-none font-semibold lg:text-[44px]">Dúvidas frequentes</h2>
          <div className="mt-5 border-t border-line">
            {faq.map(([q, a]) => (
              <details key={q} className="group border-b border-line">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold">
                  {q}
                  <span className="text-[22px] leading-none font-normal text-bronze transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="pb-5 text-[15.5px] leading-relaxed text-osso/90">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contato" className="scroll-mt-28">
          <h2 className="font-display text-[36px] leading-none font-semibold lg:text-[44px]">Fale com a gente</h2>
          <p className="mt-4 text-[17px] text-osso/90">
            Gente de verdade responde, de preferência pelo WhatsApp.{site.serviceHours && ` Atendimento: ${site.serviceHours}.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={whatsappLink("Olá! Vim pelo site da Cortez.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-bronze px-6 font-bold text-tinta hover:brightness-110">
              <ChatIcon size={20} /> WhatsApp
            </a>
            <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-borda px-6 font-medium hover:border-bronze">
              <InstagramIcon size={20} /> {site.instagramHandle}
            </a>
            {site.email && (
              <a href={`mailto:${site.email}`} className="inline-flex h-12 items-center gap-2 rounded-full border border-borda px-6 font-medium hover:border-bronze">
                <MailIcon size={20} /> {site.email}
              </a>
            )}
          </div>
          {(site.legalName || site.cnpj) && (
            <p className="mt-6 text-[14px] text-cinza">
              {site.legalName}
              {site.legalName && site.cnpj && " · "}
              {site.cnpj && `CNPJ ${site.cnpj}`}
            </p>
          )}
        </section>
      </div>
    </>
  );
}
