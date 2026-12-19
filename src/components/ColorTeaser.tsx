"use client";

// "Encontre sua cor": a Roda em versão de vitrine, só com as cores que a
// loja vende. Tocar numa cor veste a camiseta do centro. A experiência
// completa (a roda de verdade) fica em /explorar.

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { Variant } from "@/lib/types";
import { ArrowRight } from "./Icons";
import { variantHref } from "./ProductCard";
import { ShirtRender } from "./ShirtRender";

export function ColorTeaser({ variants }: { variants: Variant[] }) {
  const [idx, setIdx] = useState(0);
  const current = variants[idx];
  if (!current) return null;

  return (
    <div className="mx-auto w-full max-w-[440px]">
      <div className="relative aspect-square">
        <div aria-hidden className="absolute inset-[7%] rounded-full border border-bronze/25" />
        <div className="absolute inset-[15%] overflow-hidden rounded-full">
          <ShirtRender
            color={current.color.hex}
            fit={current.product.fit}
            sizes="(min-width: 1024px) 320px, 70vw"
            label={`Camiseta ${current.product.name} ${current.color.name}`}
            className="mt-[3%]"
          />
        </div>
        {variants.map((v, i) => {
          const a = ((i / variants.length) * 360 - 90) * (Math.PI / 180);
          return (
            <button
              key={`${v.product.id}-${v.color.name}`}
              onClick={() => setIdx(i)}
              aria-label={`${v.color.name} (${v.product.name})`}
              aria-pressed={i === idx}
              className="group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
              style={{ left: `${50 + Math.cos(a) * 43}%`, top: `${50 + Math.sin(a) * 43}%` }}
            >
              <span
                className={`block size-7 rounded-full transition-transform group-hover:scale-110 ${
                  i === idx ? "ring-2 ring-bronze ring-offset-2 ring-offset-tinta" : "ring-1 ring-borda"
                }`}
                style={{ background: v.color.hex }}
              />
            </button>
          );
        })}
      </div>
      <Link href={variantHref(current)} className="group mx-auto mt-4 flex w-fit items-center gap-3 text-center">
        <span>
          <span className="block font-display text-[26px] leading-none font-semibold">
            {current.product.name} {current.color.name}
          </span>
          <span className="mt-1 block text-[15px] text-cinza">{formatPrice(current.product.priceCents)} · ver tamanhos</span>
        </span>
        <ArrowRight size={20} className="text-bronze transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
