"use client";

// Seção "A Roda" da página inicial: gire a roda e veja as camisetas mais
// parecidas com a cor escolhida.

import Link from "next/link";
import { useMemo, useState } from "react";
import { describeColor, similarity } from "@/lib/color";
import type { Variant } from "@/lib/types";
import { ColorWheel, hexToWheel, wheelToHex } from "./ColorWheel";
import { variantHref } from "./ProductCard";
import { Shirt } from "./Shirt";

export function HomeWheel({ variants }: { variants: Variant[] }) {
  const [wheel, setWheel] = useState(hexToWheel("#D62828"));
  const color = wheelToHex(wheel);
  const near = useMemo(
    () =>
      variants
        .map((v) => ({ v, match: similarity(color, v.color.hex) }))
        .sort((a, b) => b.match - a.match)
        .slice(0, 5),
    [variants, color],
  );

  return (
    <section className="border-t border-line">
      <div className="page-x flex flex-col items-center gap-16 py-24 lg:flex-row lg:gap-20">
        <ColorWheel value={wheel} onChange={setWheel} variant="ring" className="w-full max-w-[min(520px,calc(100svh-120px))] shrink-0 lg:w-[min(520px,42vw)]">
          <div className="grid size-full place-items-center p-[14%]">
            <Shirt color={color} className="w-full" label={`Camiseta ${describeColor(color)}`} />
          </div>
        </ColorWheel>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[56px] leading-[.95] font-semibold lg:text-[72px]">A Roda</h2>
          <p className="mt-5 max-w-[480px] text-lg text-cinza lg:text-xl">
            Arraste a cor e o anel de fora. A vitrine se reorganiza em volta dela, da mais parecida à mais distante.
          </p>
          <div className="mt-9 grid max-w-[560px] grid-cols-5 gap-2 sm:gap-3">
            {near.map(({ v, match }) => (
              <Link key={`${v.product.id}-${v.color.name}`} href={variantHref(v)} className="group">
                <div className="rounded-[2px] border border-line bg-card p-2.5 group-hover:border-bronze/60">
                  <Shirt color={v.color.hex} className="w-full" label={`${v.product.name} ${v.color.name}`} />
                </div>
                <div className="mt-2 text-[15px] font-medium">{match}%</div>
              </Link>
            ))}
          </div>
          <Link href="/camisetas" className="mt-8 inline-flex h-12 items-center rounded-full border border-bronze px-6 font-medium text-bronze hover:bg-bronze hover:text-tinta">
            Ver a vitrine por cor
          </Link>
        </div>
      </div>
    </section>
  );
}
