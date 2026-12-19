"use client";

// A sacola: itens, frete pelo CEP, total e o botão que leva ao pagamento.
// Os preços e o estoque vêm do catálogo atual (prop "products"), não do que
// ficou salvo no navegador: se algo mudou, a sacola mostra o certo.

import Link from "next/link";
import { useState } from "react";
import { bestSellers } from "@/lib/catalog";
import { formatPrice, installmentText } from "@/lib/format";
import { policies } from "@/lib/policies";
import { missingForFreeShipping, quoteShipping } from "@/lib/shipping";
import { site } from "@/lib/site";
import type { CartItem, Product } from "@/lib/types";
import { itemKey, useCart } from "./CartProvider";
import { CheckIcon, ExchangeIcon, ShieldIcon } from "./Icons";
import { PaymentBadges } from "./PaymentBadges";
import { CARD_SIZES, fitLabel, ProductCard } from "./ProductCard";
import { ProductImage } from "./ProductImage";
import { ShippingEstimator } from "./ShippingEstimator";

type Fulfillment = "entrega" | "retirada";
const MAX_PER_ITEM = 10;
const CEP_INPUT_ID = "sacola-cep";

export function CartView({ products }: { products: Product[] }) {
  const { ready, items, setQuantity, remove } = useCart();
  const [cep, setCep] = useState<string | null>(null);
  const [fulfillment, setFulfillment] = useState<Fulfillment>("entrega");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = items.map((item) => {
    const product = byId.get(item.productId);
    const stock = product?.stock[item.size] ?? 0;
    const available = Boolean(product && product.colors.some((c) => c.name === item.color) && stock > 0);
    return { item, product, stock, available, priceCents: product?.priceCents ?? item.priceCents };
  });
  const subtotalCents = lines.reduce((n, l) => n + (l.available ? l.priceCents * l.item.quantity : 0), 0);
  const pickupOffered = Boolean(site.pickupAddress);
  const delivery = !pickupOffered || fulfillment === "entrega";
  const quote = delivery && cep ? quoteShipping(cep, subtotalCents) : null;
  const shippingCents = delivery ? (quote?.priceCents ?? null) : 0;
  const totalCents = subtotalCents + (shippingCents ?? 0);
  const missing = missingForFreeShipping(subtotalCents);
  const unavailable = lines.filter((l) => !l.available || l.item.quantity > l.stock);

  async function checkout() {
    setError(null);
    if (unavailable.length) {
      setError("Ajuste os itens marcados antes de continuar.");
      return;
    }
    if (delivery && !cep) {
      setError("Informe o CEP para calcular a entrega.");
      const input = document.getElementById(CEP_INPUT_ID);
      input?.scrollIntoView({ behavior: "smooth", block: "center" });
      input?.focus({ preventScroll: true });
      return;
    }
    setLoading(true);
    try {
      // Mandamos só o que foi escolhido (id, cor, tamanho, quantidade) e o CEP.
      // Preço e frete são calculados de novo no servidor: nunca confiamos no navegador.
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillment: delivery ? "entrega" : "retirada",
          cep: delivery ? cep : undefined,
          items: items.map(({ productId, color, size, quantity }) => ({ productId, color, size, quantity })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.checkoutUrl) throw new Error(data.error ?? "Não foi possível abrir o pagamento. Tente de novo.");
      window.location.href = data.checkoutUrl;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível abrir o pagamento. Tente de novo.");
      setLoading(false);
    }
  }

  if (!ready) {
    return <div aria-busy="true" aria-label="Carregando a sacola" className="h-72 rounded-[2px] bg-pedra/60" />;
  }

  if (items.length === 0) {
    return (
      <>
        <div className="grid place-items-center rounded-[2px] border border-line bg-card px-6 py-14 text-center">
          <h2 className="font-display text-[38px] leading-none font-semibold">Sua sacola está vazia</h2>
          <p className="mt-3 max-w-sm text-cinza">Escolha a sua armadura. As mais vendidas estão logo aqui embaixo.</p>
          <Link href="/camisetas" className="mt-6 inline-flex h-12 items-center rounded-full bg-bronze px-7 font-bold text-tinta hover:brightness-110">
            Ver camisetas
          </Link>
        </div>
        <h2 className="mt-14 font-display text-[32px] leading-none font-semibold">Mais vendidas</h2>
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-4">
          {bestSellers(products, 4).map((v) => (
            <ProductCard key={`${v.product.id}-${v.color.name}`} variant={v} sizes={CARD_SIZES} />
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
      <ul className="divide-y divide-line border-y border-line">
        {lines.map(({ item, product, stock, available, priceCents }) => {
          const key = itemKey(item);
          const max = Math.min(MAX_PER_ITEM, Math.max(stock, 1));
          return (
            <li key={key} className="flex gap-4 py-5">
              <Link
                href={`/camisetas/${item.slug}?cor=${encodeURIComponent(item.color)}`}
                className="w-24 shrink-0 self-start overflow-hidden rounded-[2px] sm:w-28"
              >
                <ProductImage product={{ name: item.name, fit: item.fit }} color={colorOf(item, product)} sizes="112px" decorative />
                <span className="sr-only">{item.name} {item.color}</span>
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/camisetas/${item.slug}?cor=${encodeURIComponent(item.color)}`} className="font-display text-[26px] leading-none font-semibold hover:text-bronze">
                      {item.name}
                    </Link>
                    <p className="mt-1.5 text-[14px] text-cinza">
                      {item.color} · {fitLabel(item.fit)} · Tamanho {item.size}
                    </p>
                    {item.quantity > 1 && <p className="text-[14px] text-cinza">{formatPrice(priceCents)} cada</p>}
                  </div>
                  <p className="font-bold whitespace-nowrap">{formatPrice(priceCents * item.quantity)}</p>
                </div>

                {!available ? (
                  <p className="mt-2 text-[14px] font-bold text-red-300">Esgotou. Remova para continuar.</p>
                ) : item.quantity > stock ? (
                  <p className="mt-2 text-[14px] font-bold text-red-300">Só temos {stock} no {item.size}. Diminua a quantidade.</p>
                ) : null}

                <div className="mt-auto flex items-center gap-3 pt-3">
                  {available && (
                    <div className="flex items-center rounded-full border border-borda">
                      <button
                        onClick={() => setQuantity(key, item.quantity - 1)}
                        className="grid size-10 place-items-center text-lg hover:text-bronze"
                        aria-label={`Diminuir quantidade de ${item.name} ${item.color} ${item.size}`}
                      >
                        −
                      </button>
                      <span className="w-6 text-center tabular-nums" aria-live="polite">{item.quantity}</span>
                      <button
                        onClick={() => setQuantity(key, Math.min(max, item.quantity + 1))}
                        disabled={item.quantity >= max}
                        className="grid size-10 place-items-center text-lg hover:text-bronze disabled:opacity-35"
                        aria-label={`Aumentar quantidade de ${item.name} ${item.color} ${item.size}`}
                      >
                        +
                      </button>
                    </div>
                  )}
                  <button onClick={() => remove(key)} className="ml-auto text-[14.5px] text-cinza underline-offset-4 hover:text-osso hover:underline">
                    Remover
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit space-y-6 rounded-[2px] border border-line bg-pedra p-5 sm:p-6 lg:sticky lg:top-[100px]">
        <h2 className="text-lg font-bold">Resumo do pedido</h2>

        {policies.freeShippingFromCents > 0 && delivery && (
          <div>
            <p className="flex items-center gap-1.5 text-[14.5px]">
              {missing > 0 ? (
                <span>
                  Faltam <strong>{formatPrice(missing)}</strong> para o frete grátis.
                </span>
              ) : (
                <>
                  <CheckIcon size={18} className="text-bronze" /> Você ganhou frete grátis.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
              <div
                className="h-full rounded-full bg-bronze transition-[width] duration-500"
                style={{ width: `${Math.min(100, (subtotalCents / policies.freeShippingFromCents) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {pickupOffered && (
          <fieldset className="space-y-2.5">
            <legend className="mb-2.5 font-bold">Como você quer receber?</legend>
            {(
              [
                ["entrega", "Receber em casa", "Frete e prazo pelo CEP"],
                ["retirada", "Retirar", `Grátis · ${site.pickupAddress}`],
              ] as const
            ).map(([value, title, desc]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 rounded-[2px] border p-3.5 ${fulfillment === value ? "border-bronze" : "border-line"}`}
              >
                <input
                  type="radio"
                  name="fulfillment"
                  value={value}
                  checked={fulfillment === value}
                  onChange={() => setFulfillment(value)}
                  className="mt-1 accent-[#C9A24B]"
                />
                <span>
                  <span className="block font-bold">{title}</span>
                  <span className="text-[14px] text-cinza">{desc}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}

        {delivery && <ShippingEstimator subtotalCents={subtotalCents} onCepChange={setCep} title="Entrega" inputId={CEP_INPUT_ID} />}

        <dl className="space-y-2 border-t border-line pt-5">
          <div className="flex justify-between">
            <dt className="text-cinza">Subtotal</dt>
            <dd>{formatPrice(subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-cinza">Frete</dt>
            <dd>{shippingCents === null ? <span className="text-cinza">informe o CEP</span> : shippingCents === 0 ? "Grátis" : formatPrice(shippingCents)}</dd>
          </div>
          <div className="flex items-baseline justify-between pt-2">
            <dt className="text-lg font-bold">Total</dt>
            <dd className="text-[28px] font-bold">{formatPrice(totalCents)}</dd>
          </div>
          <p className="text-right text-[13.5px] text-cinza">{installmentText(totalCents)}</p>
        </dl>

        <div>
          <button
            onClick={checkout}
            disabled={loading}
            className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-bronze text-[17px] font-bold text-tinta transition hover:brightness-110 disabled:opacity-60"
          >
            <ShieldIcon size={20} />
            {loading ? "Abrindo o pagamento…" : "Finalizar compra"}
          </button>
          {error && (
            <p role="alert" className="mt-3 text-[14.5px] font-bold text-red-300">
              {error}
            </p>
          )}
          <p className="mt-3 text-center text-[13.5px] text-cinza">
            Você escolhe Pix, cartão ou boleto no ambiente seguro do Mercado Pago. Sem cadastro.
          </p>
        </div>

        <PaymentBadges className="justify-center" />

        <ul className="space-y-2.5 border-t border-line pt-5 text-[14px]">
          <li className="flex gap-2.5">
            <ExchangeIcon size={20} className="shrink-0 text-bronze" />
            <span>
              Troca em {policies.exchangeDays} dias{policies.firstExchangeFree ? ", a primeira por nossa conta" : ""}.{" "}
              <Link href="/ajuda#trocas" className="text-cinza underline underline-offset-4 hover:text-osso">Como funciona</Link>
            </span>
          </li>
          <li className="flex gap-2.5">
            <ShieldIcon size={20} className="shrink-0 text-bronze" />
            <span>Seus dados de pagamento ficam com o Mercado Pago, não com a loja.</span>
          </li>
        </ul>
      </aside>
    </div>
  );
}

// A cor do item como o catálogo conhece hoje (com fotos, se já houver).
function colorOf(item: CartItem, product?: Product) {
  return product?.colors.find((c) => c.name === item.color) ?? { name: item.color, hex: item.colorHex };
}
