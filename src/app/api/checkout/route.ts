import { MercadoPagoConfig, Preference } from "mercadopago";
import { policies } from "@/lib/policies";
import { getProducts } from "@/lib/products";
import { cepDigits, quoteShipping } from "@/lib/shipping";
import { site } from "@/lib/site";

// Cria um pagamento no Mercado Pago (Checkout Pro: Pix, cartão e boleto) e
// devolve o link para onde o cliente é levado. Este código roda só no
// servidor, então o token secreto do Mercado Pago nunca chega ao navegador.
//
// Preço e frete são recalculados aqui com o catálogo e a tabela de frete:
// o navegador só diz o que a pessoa escolheu.

type RequestItem = { productId: string; color: string; size: string; quantity: number };
type RequestBody = { items?: RequestItem[]; fulfillment?: "retirada" | "entrega"; cep?: string };

const MAX_LINES = 30;

export async function POST(request: Request) {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    // Aviso para quem cuida do site (aparece no terminal / nos logs da Vercel).
    console.error("Pagamento não configurado: defina MERCADOPAGO_ACCESS_TOKEN no .env.local (ou nas variáveis da Vercel).");
    return Response.json(
      { error: "O pagamento online está indisponível agora. Chame a gente no WhatsApp para finalizar a compra." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as RequestBody | null;
  if (!body?.items?.length || body.items.length > MAX_LINES) {
    return Response.json({ error: "Sacola vazia ou inválida." }, { status: 400 });
  }

  // Confere cada item com o catálogo. O estoque é por tamanho, então somamos
  // as quantidades do mesmo tamanho (cores diferentes) antes de comparar.
  const products = await getProducts();
  const reserved = new Map<string, number>();
  const items = [];
  let subtotalCents = 0;
  for (const item of body.items) {
    const product = products.find((p) => p.id === item.productId);
    const quantity = Math.floor(Number(item.quantity));
    const key = `${item.productId}|${item.size}`;
    const wanted = (reserved.get(key) ?? 0) + quantity;
    if (
      !product ||
      !product.sizes.includes(item.size) ||
      !product.colors.some((c) => c.name === item.color) ||
      !(quantity >= 1 && quantity <= 20) ||
      wanted > (product.stock[item.size] ?? 0)
    ) {
      return Response.json({ error: "Um item da sacola não está mais disponível. Atualize a página." }, { status: 409 });
    }
    reserved.set(key, wanted);
    subtotalCents += product.priceCents * quantity;
    items.push({
      id: `${product.id}-${item.color}-${item.size}`,
      title: `Camiseta ${product.name} (${item.color}, ${item.size})`,
      quantity,
      unit_price: product.priceCents / 100,
      currency_id: "BRL",
    });
  }

  // Entrega: o frete vem da mesma tabela que o site mostrou na sacola.
  const pickup = Boolean(site.pickupAddress) && body.fulfillment === "retirada";
  const cep = cepDigits(body.cep ?? "");
  const quote = pickup ? null : quoteShipping(cep, subtotalCents);
  if (!pickup && !quote) {
    return Response.json({ error: "Informe um CEP válido para a entrega." }, { status: 400 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const client = new MercadoPagoConfig({ accessToken });
  // Número do pedido: volta do Mercado Pago junto com o pagamento.
  const orderId = crypto.randomUUID();

  try {
    const preference = await new Preference(client).create({
      body: {
        items,
        external_reference: orderId,
        statement_descriptor: "CORTEZSTORE",
        payment_methods: { installments: policies.installments },
        ...(quote ? { shipments: { mode: "not_specified", cost: quote.priceCents / 100 } } : {}),
        metadata: {
          order_id: orderId,
          fulfillment: pickup ? "retirada" : "entrega",
          cep: pickup ? null : cep,
          shipping_cents: quote?.priceCents ?? 0,
        },
        back_urls: {
          success: `${siteUrl}/pedido/sucesso`,
          pending: `${siteUrl}/pedido/pendente`,
          failure: `${siteUrl}/pedido/erro`,
        },
        // auto_return só funciona com URL pública (https), não em localhost.
        ...(siteUrl.startsWith("https://") ? { auto_return: "approved" as const } : {}),
      },
    });
    return Response.json({ checkoutUrl: preference.init_point });
  } catch (e) {
    console.error("Erro ao criar pagamento no Mercado Pago:", e);
    return Response.json({ error: "Não foi possível iniciar o pagamento. Tente de novo em instantes." }, { status: 502 });
  }
}
