"use client";

// A vitrine: Roda de cores, atalhos, ordenação, caimento, tamanho e busca.
// Em "Por cor", as camisetas se reorganizam pela semelhança com a cor
// escolhida, em Órbita (anéis em volta da cor) ou em Grade.

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { describeColor, similarity } from "@/lib/color";
import type { Fit, Variant } from "@/lib/types";
import { ColorWheel, hexToWheel, wheelToHex, type WheelValue } from "./ColorWheel";
import { ProductCard, variantHref } from "./ProductCard";
import { Shirt } from "./Shirt";

type Sort = "popular" | "recent" | "color";

export const shortcuts = [
  ["Preto", "#16140F"], ["Branco", "#F4F4F0"], ["Cinza", "#8D99AE"], ["Vermelho", "#D62828"], ["Laranja", "#F77F00"],
  ["Amarelo", "#F2C230"], ["Verde", "#2A9D4F"], ["Azul", "#1D4ED8"], ["Roxo", "#7B2CBF"], ["Marrom", "#7F5539"],
] as const;

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`h-11 rounded-full px-[18px] text-[15px] font-medium ${
        active ? "bg-bronze font-bold text-tinta" : "border border-[#5A5348] hover:border-bronze"
      }`}
    >
      {children}
    </button>
  );
}

export function Catalog({ variants }: { variants: Variant[] }) {
  const [wheel, setWheel] = useState<WheelValue>(hexToWheel("#1D4ED8"));
  const [sort, setSort] = useState<Sort>("popular");
  const [fit, setFit] = useState<Fit | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"orbit" | "grid">("orbit");
  const searchRef = useRef<HTMLInputElement>(null);

  const color = wheelToHex(wheel);
  const colorName = describeColor(color);

  // Vindo do botão de busca do topo (?busca=1), já foca o campo.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("busca")) searchRef.current?.focus();
  }, []);

  function pickColor(hex: string) {
    setWheel(hexToWheel(hex));
    setSort("color");
  }

  const allSizes = useMemo(() => [...new Set(variants.flatMap((v) => v.product.sizes))], [variants]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = variants.filter(
      (v) =>
        (!fit || v.product.fit === fit) &&
        (!size || (v.product.stock[size] ?? 0) > 0) &&
        (!q || `${v.product.name} ${v.color.name}`.toLowerCase().includes(q)),
    );
    const withMatch = filtered.map((v) => ({ v, match: similarity(color, v.color.hex) }));
    return withMatch.sort((a, b) =>
      sort === "color"
        ? b.match - a.match
        : sort === "popular"
          ? b.v.product.popularity - a.v.product.popularity
          : b.v.product.createdAt.localeCompare(a.v.product.createdAt),
    );
  }, [variants, fit, size, query, sort, color]);

  const byColor = sort === "color";

  return (
    <section className="page-x grid grid-cols-1 gap-12 pb-24 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="space-y-8">
        <div>
          <ColorWheel
            value={wheel}
            onChange={(v) => {
              setWheel(v);
              setSort("color");
            }}
            className="mx-auto w-full max-w-[240px] lg:max-w-[300px]"
          />
          <div className="mt-5 flex items-center gap-3.5">
            <span className="size-12 shrink-0 rounded-full border-2 border-osso" style={{ background: color }} />
            <div>
              <div className="text-[17px] font-bold">{colorName}</div>
              <div className="text-sm text-cinza">{color}</div>
            </div>
          </div>
          <p className="mt-3 text-[15px] leading-snug text-cinza">
            O disco escolhe a cor e, no centro, os cinzas. O anel de fora clareia e escurece: preto no alto, branco embaixo.
          </p>
        </div>

        <div>
          <div className="mb-3 font-bold">Atalhos de cor</div>
          <div className="flex flex-wrap gap-2.5">
            {shortcuts.map(([name, hex]) => (
              <button
                key={name}
                aria-label={name}
                title={name}
                onClick={() => pickColor(hex)}
                className={`size-11 rounded-full ${byColor && color === hexToWheelHex(hex) ? "border-[3px] border-bronze" : "border border-[#5A5348]"}`}
                style={{ background: hex }}
              />
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="busca" className="mb-3 block font-bold">Buscar</label>
          <input
            id="busca"
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nome ou cor"
            className="h-12 w-full rounded-[2px] border border-[#5A5348] bg-card px-4 placeholder:text-cinza focus:border-bronze focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-3 font-bold">Ordenar</div>
          <div className="flex flex-wrap gap-2">
            <Pill active={sort === "popular"} onClick={() => setSort("popular")}>Mais populares</Pill>
            <Pill active={sort === "recent"} onClick={() => setSort("recent")}>Mais recentes</Pill>
            <Pill active={byColor} onClick={() => setSort("color")}>Por cor</Pill>
          </div>
        </div>

        <div>
          <div className="mb-3 font-bold">Caimento</div>
          <div className="flex gap-2">
            <Pill active={fit === "regular"} onClick={() => setFit(fit === "regular" ? null : "regular")}>Regular</Pill>
            <Pill active={fit === "oversized"} onClick={() => setFit(fit === "oversized" ? null : "oversized")}>Oversized</Pill>
          </div>
        </div>

        <div>
          <div className="mb-3 font-bold">Tamanho</div>
          <div className="flex gap-2">
            {allSizes.map((s) => (
              <button
                key={s}
                onClick={() => setSize(size === s ? null : s)}
                aria-pressed={size === s}
                className={`h-12 min-w-12 rounded-[2px] px-3 text-[15px] ${size === s ? "bg-bronze font-bold text-tinta" : "border border-[#5A5348] hover:border-bronze"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {list.length === 0 ? (
          <EmptyResult onReset={() => { setFit(null); setSize(null); setQuery(""); }} />
        ) : byColor ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-[40px] leading-none font-semibold">Em volta do {colorName}</h2>
              <div className="flex rounded-full border border-line p-1">
                {(["orbit", "grid"] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    aria-pressed={view === v}
                    className={`h-10 rounded-full px-[18px] text-[15px] ${view === v ? "bg-osso font-bold text-tinta" : ""}`}
                  >
                    {v === "orbit" ? "Órbita" : "Grade"}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-3 text-cinza">Quanto mais perto do centro, mais parecida com a cor escolhida.</p>
            {view === "orbit" && <Orbit items={list.slice(0, 13)} color={color} />}
            <div className="mt-12 mb-6 flex items-end justify-between">
              <h2 className="font-display text-[40px] leading-none font-semibold">Mais parecidas primeiro</h2>
              <span className="text-cinza">{list.length} peças</span>
            </div>
            <Grid items={list} showMatch />
          </>
        ) : (
          <Grid items={list} />
        )}
      </div>
    </section>
  );
}

function hexToWheelHex(hex: string) {
  return wheelToHex(hexToWheel(hex));
}

function Grid({ items, showMatch }: { items: { v: Variant; match: number }[]; showMatch?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
      {items.map(({ v, match }) => (
        <ProductCard key={`${v.product.id}-${v.color.name}`} variant={v} match={showMatch ? match : undefined} />
      ))}
    </div>
  );
}

// Órbita: as mais parecidas no anel de dentro, as mais distantes no de fora.
function Orbit({ items, color }: { items: { v: Variant; match: number }[]; color: string }) {
  const rings = [
    { r: 0.27, size: 15, items: items.slice(0, 3), start: -100 },
    { r: 0.45, size: 12.5, items: items.slice(3, 8), start: -60 },
    { r: 0.62, size: 10, items: items.slice(8, 13), start: -24 },
  ];
  return (
    <div className="relative mx-auto mt-6 aspect-square w-full max-w-[min(680px,calc(100svh-120px))] overflow-hidden rounded-[2px] border border-line bg-card">
      {[0.27, 0.45, 0.62].map((r) => (
        <div
          key={r}
          className="absolute rounded-full border border-dashed border-line"
          style={{ inset: `${(0.5 - r * 0.72) * 100}%` }}
        />
      ))}
      <div
        className="absolute top-1/2 left-1/2 size-[13%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bronze"
        style={{ background: color }}
      />
      {rings.map((ring) =>
        ring.items.map(({ v, match }, i) => {
          const a = ((ring.start + (i * 360) / ring.items.length) * Math.PI) / 180;
          const x = 50 + Math.cos(a) * ring.r * 72;
          const y = 50 + Math.sin(a) * ring.r * 72;
          return (
            <Link
              key={`${v.product.id}-${v.color.name}`}
              href={variantHref(v)}
              title={`${v.product.name} ${v.color.name}`}
              className="group absolute -translate-x-1/2 -translate-y-1/2 text-center"
              style={{ left: `${x}%`, top: `${y}%`, width: `${ring.size}%` }}
            >
              <Shirt color={v.color.hex} className="w-full drop-shadow-[0_8px_8px_rgba(0,0,0,.55)] transition-transform duration-200 group-hover:scale-110" label={`${v.product.name} ${v.color.name}`} />
              <span className="text-xs font-bold sm:text-sm">{match}%</span>
            </Link>
          );
        }),
      )}
    </div>
  );
}

function EmptyResult({ onReset }: { onReset: () => void }) {
  return (
    <div className="grid place-items-center rounded-[2px] border border-line bg-card px-6 py-20 text-center">
      <Shirt color="#2E2A25" print={false} className="w-28 opacity-70" />
      <h2 className="mt-6 font-display text-4xl font-semibold">Nada com esses filtros</h2>
      <p className="mt-2 max-w-sm text-cinza">Tente outro tamanho ou caimento. A Roda sempre mostra as cores mais próximas que temos.</p>
      <button onClick={onReset} className="mt-6 h-12 rounded-full border border-bronze px-6 font-medium text-bronze hover:bg-bronze hover:text-tinta">
        Limpar filtros
      </button>
    </div>
  );
}
