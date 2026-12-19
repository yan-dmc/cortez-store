import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { policies } from "@/lib/policies";
import { whatsappLink } from "@/lib/site";
import { ClearCart } from "./ClearCart";
import { OrderRef } from "./OrderRef";

// Páginas para onde o Mercado Pago devolve o cliente depois do pagamento.
const messages = {
  sucesso: {
    title: "Pedido confirmado",
    text: `Obrigado pela compra! O comprovante chega no seu e-mail pelo Mercado Pago. Postamos em até ${policies.dispatchDays} dias úteis e mandamos o código de rastreio.`,
  },
  pendente: {
    title: "Pagamento em análise",
    text: "Se escolheu Pix, conclua o pagamento no app do seu banco. Boleto leva até 3 dias úteis para compensar. Assim que for aprovado, seu pedido segue para separação.",
  },
  erro: {
    title: "Pagamento não concluído",
    text: "O pagamento não foi aprovado. Sua sacola continua salva: tente de novo, com outro cartão ou no Pix.",
  },
} as const;

export function generateStaticParams() {
  return Object.keys(messages).map((status) => ({ status }));
}

export default function OrderStatusPage(props: PageProps<"/pedido/[status]">) {
  return (
    <Suspense fallback={<section className="min-h-[60svh]" />}>
      <OrderStatus params={props.params} />
    </Suspense>
  );
}

async function OrderStatus({ params }: Pick<PageProps<"/pedido/[status]">, "params">) {
  const { status } = await params;
  const msg = messages[status as keyof typeof messages];
  if (!msg) notFound();

  return (
    <section className="page-x mx-auto max-w-3xl py-20 text-center lg:py-28">
      {status === "sucesso" && <ClearCart />}
      <h1 className="font-display text-[48px] leading-none font-semibold lg:text-[60px]">{msg.title}</h1>
      <OrderRef />
      <p className="mx-auto mt-4 max-w-xl text-lg text-cinza">{msg.text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={status === "erro" ? "/carrinho" : "/camisetas"}
          className="inline-flex h-14 items-center rounded-full bg-bronze px-8 font-bold text-tinta hover:brightness-110"
        >
          {status === "erro" ? "Voltar para a sacola" : "Continuar comprando"}
        </Link>
        <a
          href={whatsappLink("Olá! Quero falar sobre o meu pedido na Cortez.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-14 items-center rounded-full border border-borda px-8 font-medium hover:border-bronze"
        >
          Falar no WhatsApp
        </a>
      </div>
    </section>
  );
}
