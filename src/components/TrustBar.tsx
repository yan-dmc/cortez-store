import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { policies } from "@/lib/policies";
import { ExchangeIcon, PixIcon, ShieldIcon, TruckIcon } from "./Icons";

// As quatro respostas que o cliente procura antes de comprar de uma loja
// que ele ainda não conhece: entrega, segurança, troca e pagamento.
export function trustItems() {
  const free = policies.freeShippingFromCents;
  return [
    {
      Icon: TruckIcon,
      title: "Entrega para todo o Brasil",
      text: free > 0 ? `Frete grátis acima de ${formatPrice(free)}. Prazo pelo CEP.` : "Valor e prazo pelo CEP, antes de pagar.",
      href: "/ajuda#frete",
    },
    {
      Icon: ShieldIcon,
      title: "Compra segura",
      text: "Pagamento processado pelo Mercado Pago.",
      href: "/ajuda#pagamento",
    },
    {
      Icon: ExchangeIcon,
      title: `Troca em ${policies.exchangeDays} dias`,
      text: policies.firstExchangeFree ? "Tamanho ou cor. A primeira troca é por nossa conta." : "Troque tamanho ou cor sem complicação.",
      href: "/ajuda#trocas",
    },
    {
      Icon: PixIcon,
      title: `Pix ou ${policies.installments}x sem juros`,
      text: "Cartão de crédito, Pix ou boleto.",
      href: "/ajuda#pagamento",
    },
  ];
}

export function TrustBar() {
  return (
    <section aria-label="Por que comprar na Cortez" className="border-y border-line bg-pedra/60">
      <ul className="page-x grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:grid-cols-4 lg:gap-8 lg:py-8">
        {trustItems().map(({ Icon, title, text, href }) => (
          <li key={title}>
            <Link href={href} className="group flex flex-col gap-2 sm:flex-row sm:gap-3.5">
              <Icon size={26} className="shrink-0 text-bronze" />
              <span>
                <span className="block text-[15px] leading-snug font-bold group-hover:text-bronze">{title}</span>
                <span className="mt-0.5 block text-[13.5px] leading-snug text-cinza">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
