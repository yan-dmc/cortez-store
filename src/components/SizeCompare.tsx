"use client";

// "Compare com a que você já tem": a pessoa mede a largura da camiseta
// favorita (de uma axila à outra) e vê a diferença para cada tamanho.

import { useState } from "react";
import type { Product } from "@/lib/types";

export function SizeCompare({ product, initialSize }: { product: Product; initialSize: string | null }) {
  const sizes = product.sizes.filter((s) => product.measurements[s]);
  const [width, setWidth] = useState("");
  const [size, setSize] = useState(initialSize && product.measurements[initialSize] ? initialSize : sizes[Math.min(1, sizes.length - 1)]);

  if (sizes.length === 0) return null;

  const mine = Number(width.replace(",", "."));
  const valid = mine >= 30 && mine <= 90;
  const theirs = product.measurements[size]?.width ?? 0;
  const diff = valid ? Math.round(theirs - mine) : 0;
  const closest = valid
    ? sizes.reduce((best, s) =>
        Math.abs(product.measurements[s].width - mine) < Math.abs(product.measurements[best].width - mine) ? s : best,
      )
    : null;

  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
      <div className="relative grid aspect-[4/3] place-items-center rounded-[2px] border border-line bg-card p-8">
        <svg viewBox="0 0 400 300" className="w-full max-w-[440px]" aria-hidden>
          <path d="M110 30L50 62L20 130L70 148L88 116V270H312V116L330 148L380 130L350 62L290 30Q200 70 110 30Z" fill="none" stroke="#EFE9DC" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M118 46L66 74L42 128L80 140L96 112V262H304V112L320 140L358 128L334 74L282 46Q200 82 118 46Z" fill="none" stroke="#C9A24B" strokeWidth="2" strokeDasharray="7 6" />
          <line x1="88" y1="118" x2="312" y2="118" stroke="#B8B1A1" strokeWidth="1.5" />
        </svg>
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3 text-sm">
          <span className="rounded-full border border-osso px-3 py-1">{size}: {theirs} cm</span>
          {valid && <span className="rounded-full border border-bronze px-3 py-1 text-bronze">Sua: {mine} cm</span>}
        </div>
      </div>
      <div>
        <h2 className="font-display text-[38px] leading-none font-semibold sm:text-[48px]">Compare com a que você já tem</h2>
        <p className="mt-4 max-w-md text-lg text-cinza">Meça a largura da sua camiseta favorita, de uma axila à outra, e digite aqui.</p>
        <div className="mt-6 flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="larg" className="mb-2 block text-[15px]">Largura da sua camiseta (cm)</label>
            <input
              id="larg"
              inputMode="decimal"
              value={width}
              placeholder="Ex.: 56"
              onChange={(e) => setWidth(e.target.value)}
              className="h-14 w-40 rounded-[2px] border border-[#5A5348] bg-card px-4 text-[17px] placeholder:text-cinza focus:border-bronze focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={`h-14 min-w-14 rounded-[2px] px-3 ${size === s ? "bg-bronze font-bold text-tinta" : "border border-[#5A5348]"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        {valid && (
          <div aria-live="polite">
            <p className="mt-6 text-xl font-bold">
              A {product.name} {size} tem{" "}
              {diff === 0 ? "a mesma largura que a sua" : `${Math.abs(diff)} cm a ${diff > 0 ? "mais" : "menos"} de largura que a sua`}.
            </p>
            <p className="mt-2 text-cinza">
              {diff > 1 ? "Vai ficar mais solta." : diff < -1 ? "Vai ficar mais justa." : "O caimento vai ser parecido."}{" "}
              {closest && closest !== size && `Se quiser o mesmo caimento, o ${closest} é o mais próximo.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
