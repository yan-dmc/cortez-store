"use client";

// Provador da Roda: a pessoa veste a Cortez lisa e as duas rodas em volta
// mudam a cor da camiseta em tempo real. Ao lado aparece a cor mais
// parecida que a loja tem, pronta para vestir e levar.
// A pessoa aqui é uma ilustração; a versão com a foto do cliente vem depois.

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { describeColor, isLight, similarity } from "@/lib/color";
import { whatsappLink } from "@/lib/site";
import type { Variant } from "@/lib/types";
import { ColorWheel, hexToWheel, wheelToHex } from "./ColorWheel";
import { variantHref } from "./ProductCard";
import { Shirt } from "./Shirt";

const SHIRT =
  "M120 20L40 70L4 160L72 184L96 140V404Q200 416 304 404V140L328 184L396 160L360 70L280 20Q200 76 120 20Z";

export function Person({ shirt }: { shirt: string }) {
  const dark = !isLight(shirt);
  return (
    <svg viewBox="0 0 400 440" className="size-full" role="img" aria-label={`Pessoa ilustrada vestindo camiseta ${describeColor(shirt)}`}>
      <rect width="400" height="440" fill="#1B1914" />
      {/* braços */}
      <path d="M78 250 Q60 330 70 440 H110 L118 260Z M322 250 Q340 330 330 440 H290 L282 260Z" fill="#8A5A3C" />
      {/* pescoço e cabeça */}
      <rect x="176" y="120" width="48" height="50" rx="10" fill="#8A5A3C" />
      <ellipse cx="200" cy="96" rx="52" ry="60" fill="#9C6644" />
      <path d="M148 86 Q150 30 200 30 Q252 30 252 86 Q236 58 200 58 Q164 58 148 86Z" fill="#1A1410" />
      {/* camiseta lisa: só esta cor muda */}
      <g transform="translate(40 150) scale(.8)">
        <path d={SHIRT} fill={shirt} stroke={dark ? "rgba(239,233,220,.25)" : "rgba(0,0,0,.25)"} strokeWidth="3" strokeLinejoin="round" />
        <path d="M120 20Q200 76 280 20" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="10" />
        {/* dobras e sombras ficam por cima da cor */}
        <path d="M150 210Q162 300 150 396M250 210Q238 300 250 396" fill="none" stroke={dark ? "rgba(239,233,220,.07)" : "rgba(0,0,0,.12)"} strokeWidth="9" />
        <path d="M96 140 V404 Q120 408 140 409 V150Z" fill="rgba(0,0,0,.12)" />
        <image href={`/brand/capacete-${dark ? "branco" : "preto"}.png`} x="182" y="112" width="80" height="86" />
      </g>
    </svg>
  );
}

export function TryOn({ variants, intro }: { variants: Variant[]; intro?: React.ReactNode }) {
  const [wheel, setWheel] = useState(hexToWheel("#2F55B8"));

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cor");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cor vinda da página do produto
    if (c && /^#[0-9a-f]{6}$/i.test(c)) setWheel(hexToWheel(c));
  }, []);

  const color = wheelToHex(wheel);
  const storeColors = useMemo(() => {
    const seen = new Map<string, Variant>();
    for (const v of variants) if (!seen.has(v.color.name)) seen.set(v.color.name, v);
    return [...seen.values()];
  }, [variants]);
  const best = useMemo(
    () =>
      variants
        .map((v) => ({ v, match: similarity(color, v.color.hex) }))
        .sort((a, b) => b.match - a.match)[0],
    [variants, color],
  );
  const exact = best && best.match >= 90;

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)] lg:gap-14">
      {/* No celular o título vem antes da roda; no computador, ao lado. */}
      <div className="lg:hidden">{intro}</div>
      <ColorWheel value={wheel} onChange={setWheel} variant="ring" className="mx-auto w-full max-w-[min(560px,calc(100svh-120px))] lg:sticky lg:top-[110px] lg:w-[min(560px,calc(100svh-140px),42vw)]" label="Rodas do provador">
        <Person shirt={color} />
      </ColorWheel>

      <div>
        <div className="mb-8 hidden lg:block">{intro}</div>
        <div className="text-[15px] text-cinza">Cor na roda</div>
        <div className="mt-2 flex items-center gap-4">
          <span className="size-14 shrink-0 rounded-full border-2 border-osso" style={{ background: color }} />
          <div>
            <div className="font-display text-[34px] leading-none font-semibold sm:text-[40px]">{describeColor(color)}</div>
            <div className="text-[15px] text-cinza">{color} · arraste os pontos das rodas</div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[2px] border border-line bg-card p-4">
            <div className="font-bold">Roda de dentro · cor</div>
            <p className="mt-1 text-[15px] text-cinza">Escolha o tom: vermelho, verde, azul…</p>
          </div>
          <div className="rounded-[2px] border border-line bg-card p-4">
            <div className="font-bold">Anel de fora · claro e escuro</div>
            <p className="mt-1 text-[15px] text-cinza">No alto é preto, embaixo é branco, dos lados a cor pura.</p>
          </div>
        </div>

        {best && (
          <Link
            href={variantHref(best.v)}
            className="mt-6 flex items-center gap-4 rounded-[2px] border border-bronze bg-pedra p-4 hover:brightness-110"
          >
            <span className="w-20 shrink-0 rounded-[2px] bg-card p-2">
              <Shirt color={best.v.color.hex} className="w-full" label="" />
            </span>
            <span>
              <span className="block text-[13px] font-bold tracking-[.12em] text-bronze uppercase">
                Mais próxima na loja · {best.match}%
              </span>
              <span className="block font-display text-[30px] leading-tight font-semibold">
                {best.v.product.name} {best.v.color.name}
              </span>
              <span className="text-[15px] text-cinza">Ver tamanhos e levar</span>
            </span>
          </Link>
        )}

        <div className="mt-6 text-[15px] text-cinza">Cores que temos hoje · toque para vestir</div>
        <div className="mt-3 flex flex-wrap gap-3">
          {storeColors.map((v) => (
            <button
              key={v.color.name}
              onClick={() => setWheel(hexToWheel(v.color.hex))}
              className="flex flex-col items-center gap-1.5 text-[13px]"
            >
              <span
                className={`size-11 rounded-full ${best?.v.color.name === v.color.name ? "border-[3px] border-bronze" : "border border-[#5A5348]"}`}
                style={{ background: v.color.hex }}
              />
              {v.color.name}
            </button>
          ))}
        </div>

        {!exact && (
          <div className="mt-6 flex gap-3 border-t border-line pt-5">
            <span className="mt-1.5 size-2 shrink-0 rotate-45 bg-bronze" aria-hidden />
            <div>
              <div className="font-bold">Ainda não temos {describeColor(color)}</div>
              <p className="text-[15px] text-cinza">Quer que essa cor entre no próximo lote? Conte pra gente.</p>
              <a
                href={whatsappLink(`Olá! Queria uma camiseta Cortez na cor ${describeColor(color)} (${color}).`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex h-11 items-center rounded-full border border-[#5A5348] px-5 text-[15px] font-medium hover:border-bronze"
              >
                Quero essa cor
              </a>
            </div>
          </div>
        )}

        <p className="mt-6 text-[13px] text-cinza">É uma simulação: a cor na tela varia com o aparelho, a luz e o tecido.</p>
      </div>
    </div>
  );
}
