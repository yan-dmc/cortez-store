"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { itemKey, useCart } from "./CartProvider";
import { CepBox } from "./CepBox";
import { Shirt } from "./Shirt";

type Fulfillment = "retirada" | "entrega";

export function CartView() {
  const { items, totalCents, setQuantity, remove } = useCart();
  const [fulfillment, setFulfillment] = useState<Fulfillment>("retirada");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setLoading(true);
    setError(null);
    try {
      // Mandamos só o que foi escolhido (id, cor, tamanho, quantidade).
      // O preço é conferido no servidor, nunca confiamos no navegador.
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillment,
          items: items.map(({ productId, color, size, quantity }) => ({ productId, color, size, quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Não foi possível iniciar o pagamento.");
      window.location.href = data.checkoutUrl;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="grid place-items-center rounded-[2px] border border-line bg-card px-6 py-20 text-center">
        <Shirt color="#2E2A25" print={false} className="w-28 opacity-70" />
        <h2 className="mt-6 font-display text-4xl font-semibold">Sua sacola está vazia</h2>
        <p className="mt-2 text-cinza">Escolha uma cor na Roda e encontre a sua armadura.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/camisetas" className="inline-flex h-12 items-center rounded-full bg-bronze px-6 font-bold text-tinta">Ver camisetas</Link>
          <Link href="/provador" className="inline-flex h-12 items-center rounded-full border border-[#5A5348] px-6 font-medium">Girar a Roda</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => {
          const key = itemKey(item);
          return (
            <li key={key} className="flex gap-4 py-5">
              <Link href={`/camisetas/${item.slug}?cor=${encodeURIComponent(item.color)}`} className="grid size-24 shrink-0 place-items-center rounded-[2px] border border-line bg-card p-2">
                <Shirt color={item.colorHex} className="w-full" label={`${item.name} ${item.color}`} />
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-3">
                <div className="flex justify-between gap-3">
                  <div>
                    <Link href={`/camisetas/${item.slug}`} className="font-display text-[28px] leading-none font-semibold">{item.name}</Link>
                    <p className="mt-1 text-[15px] text-cinza">
                      {item.color} · {item.fit === "oversized" ? "Oversized" : "Regular"} · {item.size}
                    </p>
                  </div>
                  <p className="font-bold whitespace-nowrap">{formatPrice(item.priceCents * item.quantity)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-[#5A5348]">
                    <button onClick={() => setQuantity(key, item.quantity - 1)} className="size-10 text-lg" aria-label="Diminuir quantidade">−</button>
                    <span className="w-6 text-center" aria-live="polite">{item.quantity}</span>
                    <button onClick={() => setQuantity(key, Math.min(20, item.quantity + 1))} className="size-10 text-lg" aria-label="Aumentar quantidade">+</button>
                  </div>
                  <button onClick={() => remove(key)} className="ml-auto text-[15px] text-cinza hover:text-osso">Remover</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit space-y-6 rounded-[2px] border border-line bg-pedra p-6">
        <fieldset className="space-y-3">
          <legend className="mb-3 font-bold">Como você quer receber?</legend>
          {(
            [
              ["retirada", "Retirar na loja", `Grátis${site.storeAddress ? ` · ${site.storeAddress}` : " · loja física da Cortez"}`],
              ["entrega", "Receber em casa", "Valor e prazo calculados no pagamento"],
            ] as const
          ).map(([value, title, desc]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-start gap-3 rounded-[2px] border p-4 ${fulfillment === value ? "border-bronze" : "border-line"}`}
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
                <span className="text-[15px] text-cinza">{desc}</span>
              </span>
            </label>
          ))}
        </fieldset>

        {fulfillment === "entrega" && <CepBox />}

        <div className="space-y-2 border-t border-line pt-5">
          <div className="flex justify-between"><span className="text-cinza">Subtotal</span><span>{formatPrice(totalCents)}</span></div>
          <div className="flex justify-between">
            <span className="text-cinza">Frete</span>
            <span>{fulfillment === "retirada" ? formatPrice(0) : "no pagamento"}</span>
          </div>
          <div className="flex items-baseline justify-between pt-2">
            <span className="text-lg font-bold">Total</span>
            <span className="text-[28px] font-bold">{formatPrice(totalCents)}</span>
          </div>
        </div>

        <button
          onClick={checkout}
          disabled={loading}
          className="flex h-[60px] w-full items-center justify-center gap-2.5 rounded-full bg-bronze text-lg font-bold text-tinta hover:brightness-110 disabled:opacity-50"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
            <path d="M12 3l9 9-9 9-9-9z" />
            <path d="M8.5 12l3.5-3.5 3.5 3.5-3.5 3.5z" />
          </svg>
          {loading ? "Abrindo pagamento…" : "Pagar com Pix ou cartão"}
        </button>
        <p className="text-center text-[13px] text-cinza">Compra sem cadastro, pelo Mercado Pago.</p>
        {error && <p role="alert" className="text-[15px] text-red-300">{error}</p>}
      </aside>
    </div>
  );
}
