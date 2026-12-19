import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BagIcon, ChatIcon, ExchangeIcon, TruckIcon } from "@/components/Icons";
import { policies } from "@/lib/policies";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Minha conta",
  description: "Acompanhe seu pedido, peça uma troca e fale com a Cortez.",
};

// Ainda não há login: a compra é sem cadastro e o comprovante chega pelo
// Mercado Pago. Esta página junta o que a pessoa procura depois de comprar.
export default function AccountPage() {
  const cards = [
    {
      Icon: TruckIcon,
      title: "Acompanhar meu pedido",
      text: "O código de rastreio chega quando o pedido é postado. Quer saber como ele está? Mande o número do pedido.",
      cta: "Perguntar no WhatsApp",
      href: whatsappLink("Olá! Quero acompanhar o meu pedido. O número é: "),
      external: true,
    },
    {
      Icon: ExchangeIcon,
      title: "Trocar ou devolver",
      text: `Troca em até ${policies.exchangeDays} dias e devolução em até ${policies.returnDays} dias depois de receber.`,
      cta: "Ver como funciona",
      href: "/ajuda#trocas",
    },
    {
      Icon: BagIcon,
      title: "Minha sacola",
      text: "Sua sacola fica salva neste aparelho até você finalizar a compra.",
      cta: "Abrir a sacola",
      href: "/carrinho",
    },
    {
      Icon: ChatIcon,
      title: "Falar com a Cortez",
      text: "Dúvida de tamanho, cor ou entrega? Gente de verdade responde.",
      cta: "Ver contatos",
      href: "/ajuda#contato",
    },
  ];

  return (
    <section className="page-x pt-10 pb-20 lg:pt-14">
      <h1 className="font-display text-[48px] leading-none font-semibold lg:text-[64px]">Minha conta</h1>
      <p className="mt-3 max-w-xl text-lg text-cinza">
        Na Cortez você compra sem cadastro. O comprovante e os dados do pedido chegam no seu e-mail pelo Mercado Pago.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {cards.map(({ Icon, title, text, cta, href, external }) => {
          const content = (
            <>
              <Icon size={26} className="text-bronze" />
              <h2 className="mt-4 text-xl font-bold">{title}</h2>
              <p className="mt-2 text-cinza">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-bronze">
                {cta} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </span>
            </>
          );
          const cls = "group block rounded-[2px] border border-line bg-card p-6 transition hover:border-bronze/60";
          return external ? (
            <a key={title} href={href} target="_blank" rel="noopener noreferrer" className={cls}>
              {content}
            </a>
          ) : (
            <Link key={title} href={href} className={cls}>
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
