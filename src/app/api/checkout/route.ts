import { MercadoPagoConfig, Preference } from "mercadopago";
import { getProductById } from "@/lib/products";

// Cria um pagamento no Mercado Pago (Checkout Pro: Pix e cartão) e devolve
// o link para onde o cliente é levado. Este código roda só no servidor,
// então o token secreto do Mercado Pago nunca chega ao navegador.

type RequestItem = { productId: string; color: string; size: string; quantity: number };

export async function POST(request: Request) {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    return Response.json(
      { error: "Pagamento ainda não configurado. Defina MERCADOPAGO_ACCESS_TOKEN no .env.local." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { items?: RequestItem[]; fulfillment?: "retirada" | "entrega" }
    | null;
  if (!body?.items?.length) {
    return Response.json({ error: "Sacola vazia." }, { status: 400 });
  }

  // Confere cada item com o catálogo: o preço vem do servidor, não do navegador.
  const items = [];
  for (const item of body.items) {
    const product = await getProductById(item.productId);
    const quantity = Math.floor(Number(item.quantity));
    if (
      !product ||
      !product.sizes.includes(item.size) ||
      !product.colors.some((c) => c.name === item.color) ||
      (product.stock[item.size] ?? 0) < Math.floor(Number(item.quantity)) ||
      !(quantity >= 1 && quantity <= 20)
    ) {
      return Response.json({ error: "Um item da sacola não está mais disponível." }, { status: 400 });
    }
    items.push({
      id: `${product.id}-${item.color}-${item.size}`,
      title: `${product.name} (${item.color}, ${item.size})`,
      quantity,
      unit_price: product.priceCents / 100,
      currency_id: "BRL",
    });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const client = new MercadoPagoConfig({ accessToken });

  try {
    const preference = await new Preference(client).create({
      body: {
        items,
        // Guardamos como o cliente quer receber: retirada na loja ou entrega.
        metadata: { fulfillment: body.fulfillment === "entrega" ? "entrega" : "retirada" },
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
    return Response.json({ error: "Não foi possível iniciar o pagamento." }, { status: 502 });
  }
}
