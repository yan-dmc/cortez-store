"use client";

// Parte interativa da página do produto: escolher cor, tamanho e
// adicionar à sacola. O resto da página é renderizado no servidor.

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";
import { Shirt } from "./Shirt";

export function ProductDetails({ product }: { product: Product }) {
  const { add } = useCart();
  const [color, setColor] = useState(product.colors[0]);
  const [view, setView] = useState<"front" | "back">("front");
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (!size) return;
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceCents: product.priceCents,
      color: color.name,
      colorHex: color.hex,
      size,
      quantity: 1,
    });
    setAdded(true);
  }

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div>
        <div className="flex aspect-[4/5] items-center justify-center rounded-sm bg-panel p-10">
          <Shirt color={color.hex} view={view} label={`${product.name} ${color.name}`} className="h-full w-full" />
        </div>
        <div className="mt-3 flex gap-2 text-sm">
          {(["front", "back"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-full px-4 py-1.5 ${view === v ? "bg-cream text-ink" : "text-cream/60 hover:text-cream"}`}
            >
              {v === "front" ? "Frente" : "Verso"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs tracking-[0.3em] text-cream/60">
          {product.fit === "oversized" ? "OVERSIZED" : "REGULAR"}
        </p>
        <h1 className="mt-2 font-display text-5xl text-cream">{product.name}</h1>
        <p className="mt-3 text-2xl text-cream">{formatPrice(product.priceCents)}</p>
        <p className="mt-5 text-cream/70">{product.description}</p>

        <p className="mt-8 text-sm text-cream/80">Cor: {color.name}</p>
        <div className="mt-2 flex gap-3">
          {product.colors.map((c) => (
            <button
              key={c.name}
              onClick={() => setColor(c)}
              aria-label={c.name}
              aria-pressed={c.name === color.name}
              className={`h-9 w-9 rounded-full border-2 ${c.name === color.name ? "border-cream" : "border-transparent"}`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        <p className="mt-6 text-sm text-cream/80">Tamanho</p>
        <div className="mt-2 flex gap-2">
          {product.sizes.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              aria-pressed={size === s}
              className={`h-11 min-w-11 rounded-sm border px-3 text-sm ${
                size === s ? "border-cream bg-cream text-ink" : "border-line text-cream hover:border-cream/60"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <button
          onClick={handleAdd}
          disabled={!size}
          className="mt-8 w-full rounded-sm bg-cream py-4 text-sm font-medium text-ink hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {size ? "Adicionar à sacola" : "Escolha um tamanho"}
        </button>
        {added && (
          <p className="mt-3 text-sm text-cream/80">
            Adicionado.{" "}
            <Link href="/carrinho" className="underline">
              Ver sacola
            </Link>
          </p>
        )}

        <div className="mt-10 rounded-sm border border-dashed border-line p-5 text-sm text-cream/60">
          Em breve: provador com IA. Envie uma foto sua e veja como a camiseta fica em você.
        </div>
      </div>
    </div>
  );
}
