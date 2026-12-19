"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { itemKey, useCart } from "./CartProvider";
import { Shirt } from "./Shirt";

export function CartView() {
  const { items, totalCents, setQuantity, remove } = useCart();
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
          items: items.map(({ productId, color, size, quantity }) => ({
            productId,
            color,
            size,
            quantity,
          })),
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
      <div className="py-20 text-center">
        <p className="text-cream/70">Sua sacola está vazia.</p>
        <Link href="/camisetas" className="mt-6 inline-block underline">
          Ver camisetas
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-line">
        {items.map((item) => {
          const key = itemKey(item);
          return (
            <li key={key} className="flex gap-4 py-5">
              <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-sm bg-panel p-2">
                <Shirt color={item.colorHex} className="h-full w-full" />
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-2">
                  <div>
                    <Link href={`/camisetas/${item.slug}`} className="text-cream">
                      {item.name}
                    </Link>
                    <p className="text-xs text-cream/60">
                      {item.color} · Tamanho {item.size}
                    </p>
                  </div>
                  <p className="text-sm text-cream">{formatPrice(item.priceCents * item.quantity)}</p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <button
                    onClick={() => setQuantity(key, item.quantity - 1)}
                    className="h-8 w-8 rounded-sm border border-line"
                    aria-label="Diminuir quantidade"
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => setQuantity(key, item.quantity + 1)}
                    className="h-8 w-8 rounded-sm border border-line"
                    aria-label="Aumentar quantidade"
                  >
                    +
                  </button>
                  <button onClick={() => remove(key)} className="ml-auto text-cream/50 hover:text-cream">
                    Remover
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit rounded-sm bg-panel p-6">
        <div className="flex justify-between text-cream">
          <span>Subtotal</span>
          <span>{formatPrice(totalCents)}</span>
        </div>
        <p className="mt-2 text-xs text-cream/50">Frete calculado no pagamento.</p>
        <button
          onClick={checkout}
          disabled={loading}
          className="mt-6 w-full rounded-sm bg-cream py-4 text-sm font-medium text-ink hover:bg-white disabled:opacity-50"
        >
          {loading ? "Abrindo pagamento..." : "Finalizar compra"}
        </button>
        <p className="mt-3 text-center text-xs text-cream/50">Pix ou cartão via Mercado Pago</p>
        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
      </aside>
    </div>
  );
}
