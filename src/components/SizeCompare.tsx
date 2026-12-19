"use client";

// "Compare com a que você já tem": a pessoa mede a largura da camiseta
// favorita (de uma axila à outra) e o site diz qual tamanho fica igual.

import { useId, useState } from "react";
import type { Product } from "@/lib/types";

type Props = {
  product: Pick<Product, "name" | "sizes" | "measurements" | "stock">;
  onPick?: (size: string) => void; // escolhe o tamanho sugerido na página
};

export function SizeCompare({ product, onPick }: Props) {
  const id = useId();
  const [width, setWidth] = useState("");
  const sizes = product.sizes.filter((s) => product.measurements[s]);
  if (sizes.length === 0) return null;

  const mine = Number(width.replace(",", "."));
  const valid = mine >= 30 && mine <= 90;
  const closest = valid
    ? sizes.reduce((best, s) =>
        Math.abs(product.measurements[s].width - mine) < Math.abs(product.measurements[best].width - mine) ? s : best,
      )
    : null;
  const diff = closest ? Math.round(product.measurements[closest].width - mine) : 0;
  const soldOut = closest ? (product.stock[closest] ?? 0) <= 0 : false;

  return (
    <div className="rounded-[2px] border border-line bg-tinta/40 p-4">
      <label htmlFor={id} className="block font-bold">Compare com a sua camiseta</label>
      <p className="mt-1 text-[14px] text-cinza">Estique a sua favorita numa mesa e meça de uma axila à outra.</p>
      <div className="mt-3 flex items-center gap-3">
        <input
          id={id}
          inputMode="decimal"
          value={width}
          placeholder="Ex.: 56"
          onChange={(e) => setWidth(e.target.value.replace(/[^\d,.]/g, "").slice(0, 5))}
          className="h-12 w-28 rounded-[2px] border border-borda bg-card px-4 text-[16px] placeholder:text-cinza focus:border-bronze focus:outline-none"
        />
        <span className="text-cinza">cm de largura</span>
      </div>
      {closest && (
        <div aria-live="polite" className="mt-3 text-[15px]">
          <p>
            O <strong>{closest}</strong> da {product.name} é o mais parecido:{" "}
            {diff === 0 ? "a mesma largura da sua." : `${Math.abs(diff)} cm ${diff > 0 ? "mais larga" : "mais justa"} que a sua.`}
          </p>
          {onPick && !soldOut && (
            <button onClick={() => onPick(closest)} className="mt-2 font-bold text-bronze underline underline-offset-4">
              Escolher o {closest}
            </button>
          )}
          {soldOut && <p className="mt-1 text-cinza">Esse tamanho está esgotado no momento.</p>}
        </div>
      )}
    </div>
  );
}
