"use client";

// Explorar cores: a Roda completa, para brincar com qualquer tom.
// A camiseta do centro muda de cor enquanto você gira, e ao lado aparece
// sempre o que a loja TEM de mais parecido, pronto para comprar.
// (Na vitrine, o filtro mostra só as cores do estoque: aqui é descoberta.)

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { describeColor, hexToRgb, similarity } from "@/lib/color";
import { formatPrice } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import type { Variant } from "@/lib/types";
import { ColorWheel, hexToWheel, wheelToHex } from "./ColorWheel";
import { ArrowRight } from "./Icons";
import { fitLabel, variantHref } from "./ProductCard";
import { ProductImage } from "./ProductImage";
import { ShirtRender } from "./ShirtRender";

const CLOSE_MATCH = 88; // a partir daqui, "temos essa cor"

export function ColorExplorer({ variants, intro }: { variants: Variant[]; intro: React.ReactNode }) {
  // Começa na cor mais viva do estoque: é uma página para brincar com cor.
  const [wheel, setWheel] = useState(() => hexToWheel(mostVivid(variants) ?? "#B5552F"));

  // /explorar?cor=%23B5552F abre a roda nessa cor.
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cor");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cor vinda do endereço, uma vez
    if (c && /^#[0-9a-f]{6}$/i.test(c)) setWheel(hexToWheel(c));
  }, []);

  const color = wheelToHex(wheel);
  const ranked = useMemo(
    () =>
      variants
        .filter((v) => v.product.sizes.some((s) => (v.product.stock[s] ?? 0) > 0))
        .map((v) => ({ v, match: similarity(color, v.color.hex) }))
        .sort((a, b) => b.match - a.match),
    [variants, color],
  );
  const best = ranked[0];
  const others = ranked.slice(1, 4);

  // Uma bolinha por cor que a loja vende (sem repetir o nome).
  const storeColors = useMemo(() => {
    const seen = new Map<string, Variant>();
    for (const v of variants) if (!seen.has(v.color.name)) seen.set(v.color.name, v);
    return [...seen.values()];
  }, [variants]);

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)] lg:gap-16">
      <div className="lg:hidden">{intro}</div>

      <ColorWheel
        value={wheel}
        onChange={setWheel}
        variant="ring"
        label="Roda de cores"
        className="mx-auto w-full max-w-[min(440px,calc(100svh-200px))] lg:sticky lg:top-[110px] lg:w-[min(520px,calc(100svh-150px),40vw)] lg:max-w-none"
      >
        {/* O fundo de estúdio ocupa o círculo todo; a camiseta fica no centro. */}
        <div className="studio isolate grid size-full place-items-center overflow-hidden">
          <ShirtRender
            color={color}
            fit={best?.v.product.fit ?? "oversized"}
            backdrop={false}
            preload
            sizes="(min-width: 1024px) 400px, 75vw"
            label={`Camiseta na cor ${describeColor(color)}`}
            className="w-full shrink-0"
          />
        </div>
      </ColorWheel>

      <div>
        <div className="mb-8 hidden lg:block">{intro}</div>

        <p className="text-[13px] font-bold tracking-[.16em] text-cinza uppercase">Cor na roda</p>
        <div className="mt-2 flex items-center gap-3.5">
          <span className="size-11 shrink-0 rounded-full border-2 border-osso" style={{ background: color }} />
          <div>
            <p className="font-display text-[32px] leading-none font-semibold">{describeColor(color)}</p>
            <p className="mt-1 text-[14px] text-cinza">Dentro, o tom. No anel de fora, mais claro ou mais escuro.</p>
          </div>
        </div>

        {best && (
          <div className="mt-8">
            <p className="text-[13px] font-bold tracking-[.16em] text-bronze uppercase">
              {best.match >= CLOSE_MATCH ? "Temos essa cor" : "Mais parecida na loja"} · {best.match}%
            </p>
            <Link
              href={variantHref(best.v)}
              className="group mt-3 flex gap-4 rounded-[2px] border border-bronze/60 bg-pedra p-3 transition hover:border-bronze sm:p-4"
            >
              <div className="w-28 shrink-0 overflow-hidden rounded-[2px] sm:w-36">
                <ProductImage product={best.v.product} color={best.v.color} sizes="144px" decorative />
              </div>
              <div className="flex min-w-0 flex-col justify-center">
                <p className="font-display text-[28px] leading-none font-semibold sm:text-[32px]">
                  {best.v.product.name} {best.v.color.name}
                </p>
                <p className="mt-1.5 text-[14.5px] text-cinza">
                  {fitLabel(best.v.product.fit)} · {formatPrice(best.v.product.priceCents)}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-bold text-bronze">
                  Ver tamanhos e comprar <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>

            {others.length > 0 && (
              <div className="mt-4">
                <p className="text-[14px] text-cinza">Também parecidas</p>
                <div className="mt-2 grid grid-cols-3 gap-2.5">
                  {others.map(({ v, match }) => (
                    <Link key={`${v.product.id}-${v.color.name}`} href={variantHref(v)} className="group block">
                      <div className="overflow-hidden rounded-[2px] ring-bronze/70 group-hover:ring-1">
                        <ProductImage product={v.product} color={v.color} sizes="(min-width: 1024px) 160px, 30vw" decorative />
                      </div>
                      <p className="mt-1.5 truncate text-[13.5px] font-bold">
                        {v.product.name} {v.color.name}
                      </p>
                      <p className="text-[12.5px] text-cinza">{match}% parecida</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 border-t border-line pt-6">
          <p className="text-[14px] text-cinza">Cores que temos hoje · toque para ver</p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {storeColors.map((v) => (
              <button
                key={v.color.name}
                onClick={() => setWheel(hexToWheel(v.color.hex))}
                title={v.color.name}
                className="flex w-14 flex-col items-center gap-1.5 text-[12px]"
              >
                <span
                  className={`size-10 rounded-full ${best?.v.color.name === v.color.name && best.match >= CLOSE_MATCH ? "ring-2 ring-bronze ring-offset-2 ring-offset-tinta" : "ring-1 ring-borda"}`}
                  style={{ background: v.color.hex }}
                />
                <span className="leading-tight">{v.color.name}</span>
              </button>
            ))}
          </div>
        </div>

        {best && best.match < CLOSE_MATCH && (
          <div className="mt-6 rounded-[2px] border border-line bg-card p-4">
            <p className="font-bold">Ainda não temos {describeColor(color).toLowerCase()}</p>
            <p className="mt-1 text-[14.5px] text-cinza">Quer essa cor no próximo lote? Conte pra gente: os pedidos decidem as próximas cores.</p>
            <a
              href={whatsappLink(`Olá! Queria uma camiseta Cortez na cor ${describeColor(color)} (${color}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex h-11 items-center rounded-full border border-borda px-5 text-[14.5px] font-medium hover:border-bronze"
            >
              Quero essa cor
            </a>
          </div>
        )}

        <p className="mt-6 text-[13px] text-cinza">É uma simulação: a cor na tela varia com o aparelho e a luz.</p>
      </div>
    </div>
  );
}

// A cor com mais "croma" (diferença entre o canal mais forte e o mais fraco).
function mostVivid(variants: Variant[]) {
  const chroma = (hex: string) => {
    const rgb = hexToRgb(hex);
    return Math.max(...rgb) - Math.min(...rgb);
  };
  return [...variants].sort((a, b) => chroma(b.color.hex) - chroma(a.color.hex))[0]?.color.hex;
}
