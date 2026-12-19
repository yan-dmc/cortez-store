import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearCart } from "./ClearCart";

// Páginas para onde o Mercado Pago devolve o cliente depois do pagamento.
const messages = {
  sucesso: {
    title: "Pedido confirmado",
    text: "Obrigado pela compra! Você vai receber a confirmação por e-mail.",
  },
  pendente: {
    title: "Pagamento pendente",
    text: "Assim que o pagamento for aprovado, seu pedido segue para separação.",
  },
  erro: {
    title: "Pagamento não concluído",
    text: "Algo deu errado no pagamento. Sua sacola continua salva para tentar de novo.",
  },
} as const;

export function generateStaticParams() {
  return Object.keys(messages).map((status) => ({ status }));
}

export default async function OrderStatusPage(props: PageProps<"/pedido/[status]">) {
  const { status } = await props.params;
  const msg = messages[status as keyof typeof messages];
  if (!msg) notFound();

  return (
    <section className="mx-auto max-w-xl px-5 py-24 text-center">
      {status === "sucesso" && <ClearCart />}
      <h1 className="font-display text-5xl text-cream">{msg.title}</h1>
      <p className="mt-4 text-cream/70">{msg.text}</p>
      <Link href={status === "erro" ? "/carrinho" : "/camisetas"} className="mt-8 inline-block underline">
        {status === "erro" ? "Voltar para a sacola" : "Continuar comprando"}
      </Link>
    </section>
  );
}
