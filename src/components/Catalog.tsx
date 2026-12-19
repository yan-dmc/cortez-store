"use client";

// A vitrine: os produtos em primeiro lugar, com filtros compactos.
// "Cores disponíveis" mostra só as cores que existem no estoque; a Roda de
// cores, para explorar tons, fica na página Explorar.
// Quais filtros aparecem e onde o preço se divide são escolhidos no painel (/admin/filtros).

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { totalStock } from "@/lib/catalog";
import type { Collection, FilterToggles, Fit, Variant } from "@/lib/types";
import { CloseIcon, ExploreIcon, FilterIcon, SearchIcon } from "./Icons";
import { CARD_SIZES, ProductCard } from "./ProductCard";

type Sort = "popular" | "recent" | "price-asc" | "price-desc";
type PriceRange = "low" | "high";

const sortLabels: Record<Sort, string> = {
  popular: "Mais vendidas",
  recent: "Novidades",
  "price-asc": "Menor preço",
  "price-desc": "Maior preço",
};

const priceLabelsFor = (split: number): Record<PriceRange, string> => ({
  low: `Até ${formatPrice(split - 1)}`,
  high: `A partir de ${formatPrice(split)}`,
});

// "Égide" também é encontrada por "egide".
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Props = {
  variants: Variant[];
  colors: { name: string; hex: string }[];
  newestId?: string;
  filters: FilterToggles;
  priceSplitCents: number;
  collections?: Pick<Collection, "slug" | "name" | "productIds">[];
  // Título da página. Nas coleções, o nome e o texto da coleção.
  title?: string;
  intro?: string;
};

export function Catalog({ variants, colors, newestId, filters, priceSplitCents, collections = [], title = "Camisetas", intro }: Props) {
  const PRICE_SPLIT = priceSplitCents;
  const priceLabels = priceLabelsFor(PRICE_SPLIT);
  const showCollections = filters.collections && collections.length > 0;
  const [coll, setColl] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [sizes, setSizes] = useState<string[]>([]);
  const [fit, setFit] = useState<Fit | null>(null);
  const [price, setPrice] = useState<PriceRange | null>(null);
  const [inStock, setInStock] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("popular");
  const [panel, setPanel] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchId = useId();
  const sortId = useId();

  // Links como /camisetas?cor=Preto já chegam filtrados; ?busca=1 foca a busca.
  // useLayoutEffect aplica o filtro antes de a página aparecer (sem piscar).
  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = params.get("cor");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê a URL uma vez, ao abrir
    if (wanted && colors.some((c) => c.name === wanted)) setColor(wanted);
    const wantedColl = params.get("colecao");
    if (wantedColl && collections.some((c) => c.slug === wantedColl)) setColl(wantedColl);
    if (params.has("busca")) searchRef.current?.focus();
  }, [colors, collections]);

  const allSizes = useMemo(() => {
    const order = ["PP", "P", "M", "G", "GG", "XG", "XGG"];
    const set = [...new Set(variants.flatMap((v) => v.product.sizes))];
    return set.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }, [variants]);

  const list = useMemo(() => {
    const q = plain(query.trim());
    const inColl = coll ? collections.find((c) => c.slug === coll)?.productIds ?? [] : null;
    const filtered = variants.filter(({ product, color: c }) => {
      if (inColl && !inColl.includes(product.id)) return false;
      if (color && c.name !== color) return false;
      if (fit && product.fit !== fit) return false;
      if (price === "low" && product.priceCents >= PRICE_SPLIT) return false;
      if (price === "high" && product.priceCents < PRICE_SPLIT) return false;
      if (sizes.length && !sizes.some((s) => (product.stock[s] ?? 0) > 0)) return false;
      if (inStock && totalStock(product) <= 0) return false;
      if (q && !plain(`${product.name} ${c.name} ${product.fit}`).includes(q)) return false;
      return true;
    });
    const by: Record<Sort, (a: Variant, b: Variant) => number> = {
      popular: (a, b) => b.product.popularity - a.product.popularity,
      recent: (a, b) => b.product.createdAt.localeCompare(a.product.createdAt),
      "price-asc": (a, b) => a.product.priceCents - b.product.priceCents,
      "price-desc": (a, b) => b.product.priceCents - a.product.priceCents,
    };
    // Mesma ordem para empates: a cor principal de cada camiseta vem antes.
    const rank = (v: Variant) => v.product.colors.indexOf(v.color);
    return [...filtered].sort((a, b) => by[sort](a, b) || rank(a) - rank(b) || a.product.name.localeCompare(b.product.name));
  }, [variants, coll, collections, color, fit, price, sizes, inStock, query, sort, PRICE_SPLIT]);

  const activeCount = (coll ? 1 : 0) + (color ? 1 : 0) + sizes.length + (fit ? 1 : 0) + (price ? 1 : 0) + (inStock ? 1 : 0);

  function clearAll() {
    setColl(null);
    setColor(null);
    setSizes([]);
    setFit(null);
    setPrice(null);
    setInStock(false);
    setQuery("");
  }

  const toggleSize = (s: string) => setSizes((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  const chips = [
    coll && { label: collections.find((c) => c.slug === coll)?.name ?? coll, clear: () => setColl(null) },
    color && { label: color, clear: () => setColor(null) },
    ...sizes.map((s) => ({ label: `Tamanho ${s}`, clear: () => toggleSize(s) })),
    fit && { label: fit === "oversized" ? "Oversized" : "Regular", clear: () => setFit(null) },
    price && { label: priceLabels[price], clear: () => setPrice(null) },
    inStock && { label: "Com estoque", clear: () => setInStock(false) },
    query.trim() && { label: `“${query.trim()}”`, clear: () => setQuery("") },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const filterGroups = (
    <FilterGroups
      filters={filters}
      priceLabels={priceLabels}
      collections={showCollections ? collections : []}
      coll={coll}
      setColl={setColl}
      colors={colors}
      color={color}
      setColor={setColor}
      allSizes={allSizes}
      sizes={sizes}
      toggleSize={toggleSize}
      fit={fit}
      setFit={setFit}
      price={price}
      setPrice={setPrice}
      inStock={inStock}
      setInStock={setInStock}
    />
  );

  return (
    <>
      <div className="page-x">
        <div className="flex flex-col gap-4 pt-8 pb-5 sm:flex-row sm:items-end sm:justify-between lg:pt-10">
          <div>
            <h1 className="font-display text-[48px] leading-none font-semibold lg:text-[60px]">{title}</h1>
            <p className="mt-2 max-w-2xl text-cinza">
              {intro ?? `${new Set(variants.map((v) => v.product.id)).size} modelos em ${colors.length} cores. Escolha a sua armadura.`}
            </p>
          </div>
          <div className="relative w-full sm:w-[300px]">
            <label htmlFor={searchId} className="sr-only">Buscar camisetas</label>
            <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-cinza" />
            <input
              id={searchId}
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome ou cor"
              className="h-12 w-full rounded-full border border-borda bg-card pr-4 pl-11 text-[15px] placeholder:text-cinza focus:border-bronze focus:outline-none"
            />
          </div>
        </div>

        {/* Coleções: atalhos no topo da vitrine */}
        {showCollections && (
          <div className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-4 lg:mx-0 lg:px-0" role="group" aria-label="Coleções">
            {collections.map((c) => (
              <button
                key={c.slug}
                onClick={() => setColl(coll === c.slug ? null : c.slug)}
                aria-pressed={coll === c.slug}
                className={`h-10 shrink-0 rounded-full px-4 text-[14px] font-medium ${coll === c.slug ? "bg-bronze font-bold text-tinta" : "border border-borda hover:border-bronze"}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        {/* Cores disponíveis: só o que a loja tem em estoque */}
        {/* No celular: fichas com nome, roláveis. No computador: só as bolinhas, numa linha. */}
        {filters.colors && colors.length > 0 && <div className="flex items-center gap-4 pb-5">
          <span className="hidden w-[190px] shrink-0 text-[14px] lg:block">
            <span className="font-bold">Cores disponíveis</span>
            {color && <span className="text-cinza"> · {color}</span>}
          </span>
          <div className="no-scrollbar -mx-5 flex flex-1 items-center gap-2 overflow-x-auto px-5 lg:mx-0 lg:overflow-visible lg:px-0" role="group" aria-label="Cores disponíveis">
            <button
              onClick={() => setColor(null)}
              aria-pressed={color === null}
              className={`h-10 shrink-0 rounded-full px-4 text-[14px] font-medium ${color === null ? "bg-osso font-bold text-tinta" : "border border-borda hover:border-bronze"}`}
            >
              Todas
            </button>
            {colors.map((c) => (
              <button
                key={c.name}
                onClick={() => setColor(color === c.name ? null : c.name)}
                aria-pressed={color === c.name}
                title={c.name}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-full pr-4 pl-1.5 text-[14px] lg:size-10 lg:justify-center lg:p-0 ${
                  color === c.name
                    ? "bg-osso font-bold text-tinta lg:bg-transparent lg:ring-2 lg:ring-bronze lg:ring-offset-2 lg:ring-offset-tinta"
                    : "border border-borda hover:border-bronze"
                }`}
              >
                <span className="size-7 rounded-full border border-black/30 lg:size-8" style={{ background: c.hex }} />
                <span className="lg:sr-only">{c.name}</span>
              </button>
            ))}
            <Link
              href="/explorar"
              className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-dashed border-bronze/60 px-4 text-[14px] text-bronze hover:border-bronze lg:ml-3"
            >
              <ExploreIcon size={18} /> Outra cor? Explore a Roda
            </Link>
          </div>
        </div>}
      </div>

      {/* Barra fixa: filtros e ordem sempre à mão */}
      <div className="sticky top-16 z-20 border-y border-line bg-tinta/95 backdrop-blur lg:top-[76px]">
        <div className="page-x flex h-14 items-center gap-3">
          <button
            onClick={() => setPanel(true)}
            className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-borda px-4 text-[14px] font-medium hover:border-bronze"
          >
            <FilterIcon size={18} />
            Filtros{activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-bronze text-[11px] font-bold text-tinta">{activeCount}</span>}
          </button>
          {filters.sizes && <div className="hidden items-center gap-1.5 xl:flex" role="group" aria-label="Tamanho">
            {allSizes.map((s) => (
              <button
                key={s}
                onClick={() => toggleSize(s)}
                aria-pressed={sizes.includes(s)}
                className={`h-10 min-w-10 rounded-[3px] px-2.5 text-[14px] ${sizes.includes(s) ? "bg-bronze font-bold text-tinta" : "border border-borda hover:border-bronze"}`}
              >
                {s}
              </button>
            ))}
          </div>}
          {filters.fit && <div className="hidden items-center gap-1.5 xl:flex" role="group" aria-label="Modelagem">
            {(["regular", "oversized"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFit(fit === f ? null : f)}
                aria-pressed={fit === f}
                className={`h-10 rounded-full px-4 text-[14px] ${fit === f ? "bg-bronze font-bold text-tinta" : "border border-borda hover:border-bronze"}`}
              >
                {f === "regular" ? "Regular" : "Oversized"}
              </button>
            ))}
          </div>}
          <span className="ml-auto hidden text-[14px] text-cinza sm:block" aria-live="polite">
            {list.length} {list.length === 1 ? "opção" : "opções"}
          </span>
          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <label htmlFor={sortId} className="text-[14px] text-cinza">Ordenar</label>
            <select
              id={sortId}
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-10 rounded-full border border-borda bg-tinta pr-3 pl-3.5 text-[14px] font-medium focus:border-bronze focus:outline-none"
            >
              {Object.entries(sortLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <section className="page-x pt-5 pb-20" aria-label="Lista de camisetas">
        {chips.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button key={c.label} onClick={c.clear} className="flex h-9 items-center gap-1.5 rounded-full bg-pedra pr-2.5 pl-3.5 text-[13.5px] hover:text-bronze">
                {c.label} <CloseIcon size={14} />
                <span className="sr-only">remover filtro</span>
              </button>
            ))}
            <button onClick={clearAll} className="h-9 px-2 text-[13.5px] text-bronze underline underline-offset-4">Limpar tudo</button>
          </div>
        )}

        {list.length === 0 ? (
          <div className="grid place-items-center rounded-[2px] border border-line bg-card px-6 py-16 text-center">
            <h2 className="font-display text-[34px] leading-none font-semibold">Nada com esses filtros</h2>
            <p className="mt-3 max-w-sm text-cinza">Tente outro tamanho ou outra cor. Se procura um tom específico, a Roda mostra o mais parecido que temos.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={clearAll} className="h-12 rounded-full bg-bronze px-6 font-bold text-tinta">Limpar filtros</button>
              <Link href="/explorar" className="inline-flex h-12 items-center rounded-full border border-borda px-6 font-medium hover:border-bronze">Explorar cores</Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
            {list.map((v, i) => (
              <ProductCard
                key={`${v.product.id}-${v.color.name}`}
                variant={v}
                badge={v.product.id === newestId ? "Novo" : undefined}
                sizes={CARD_SIZES}
                preload={i < 4}
              />
            ))}
          </div>
        )}
      </section>

      <FilterPanel open={panel} onClose={() => setPanel(false)} count={list.length} onClear={clearAll}>
        {filterGroups}
      </FilterPanel>
    </>
  );
}

type GroupProps = {
  filters: FilterToggles;
  priceLabels: Record<PriceRange, string>;
  collections: Pick<Collection, "slug" | "name">[];
  coll: string | null;
  setColl: (c: string | null) => void;
  colors: { name: string; hex: string }[];
  color: string | null;
  setColor: (c: string | null) => void;
  allSizes: string[];
  sizes: string[];
  toggleSize: (s: string) => void;
  fit: Fit | null;
  setFit: (f: Fit | null) => void;
  price: PriceRange | null;
  setPrice: (p: PriceRange | null) => void;
  inStock: boolean;
  setInStock: (v: boolean) => void;
};

function FilterGroups(p: GroupProps) {
  const pill = (active: boolean) =>
    `h-11 rounded-full px-4 text-[15px] ${active ? "bg-bronze font-bold text-tinta" : "border border-borda hover:border-bronze"}`;
  return (
    <div className="space-y-7">
      {p.collections.length > 0 && (
        <fieldset>
          <legend className="mb-3 font-bold">Coleção</legend>
          <div className="flex flex-wrap gap-2">
            {p.collections.map((c) => (
              <button key={c.slug} onClick={() => p.setColl(p.coll === c.slug ? null : c.slug)} aria-pressed={p.coll === c.slug} className={pill(p.coll === c.slug)}>
                {c.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {p.filters.sizes && <fieldset>
        <legend className="mb-3 font-bold">Tamanho</legend>
        <div className="flex flex-wrap gap-2">
          {p.allSizes.map((s) => (
            <button
              key={s}
              onClick={() => p.toggleSize(s)}
              aria-pressed={p.sizes.includes(s)}
              className={`h-12 min-w-12 rounded-[3px] px-3 text-[15px] ${p.sizes.includes(s) ? "bg-bronze font-bold text-tinta" : "border border-borda hover:border-bronze"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>}
      {p.filters.colors && p.colors.length > 0 && <fieldset>
        <legend className="mb-3 font-bold">Cor</legend>
        <div className="flex flex-wrap gap-2.5">
          {p.colors.map((c) => (
            <button
              key={c.name}
              onClick={() => p.setColor(p.color === c.name ? null : c.name)}
              aria-pressed={p.color === c.name}
              className="flex w-16 flex-col items-center gap-1.5 text-[12.5px]"
            >
              <span
                className={`size-10 rounded-full ${p.color === c.name ? "ring-2 ring-bronze ring-offset-2 ring-offset-tinta" : "ring-1 ring-borda"}`}
                style={{ background: c.hex }}
              />
              {c.name}
            </button>
          ))}
        </div>
      </fieldset>}
      {p.filters.fit && <fieldset>
        <legend className="mb-3 font-bold">Modelagem</legend>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => p.setFit(p.fit === "regular" ? null : "regular")} aria-pressed={p.fit === "regular"} className={pill(p.fit === "regular")}>
            Regular
          </button>
          <button onClick={() => p.setFit(p.fit === "oversized" ? null : "oversized")} aria-pressed={p.fit === "oversized"} className={pill(p.fit === "oversized")}>
            Oversized
          </button>
        </div>
        <p className="mt-2 text-[13.5px] text-cinza">Regular veste rente ao corpo. Oversized é mais larga, com ombro caído.</p>
      </fieldset>}
      {p.filters.price && <fieldset>
        <legend className="mb-3 font-bold">Preço</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(p.priceLabels) as PriceRange[]).map((r) => (
            <button key={r} onClick={() => p.setPrice(p.price === r ? null : r)} aria-pressed={p.price === r} className={pill(p.price === r)}>
              {p.priceLabels[r]}
            </button>
          ))}
        </div>
      </fieldset>}
      {p.filters.stock && <label className="flex cursor-pointer items-center justify-between gap-4">
        <span>
          <span className="block font-bold">Só com estoque</span>
          <span className="text-[13.5px] text-cinza">Esconde o que esgotou</span>
        </span>
        <input type="checkbox" checked={p.inStock} onChange={(e) => p.setInStock(e.target.checked)} className="size-5 accent-[#C9A24B]" />
      </label>}
    </div>
  );
}

// Painel de filtros: gaveta lateral no computador, folha de baixo no celular.
function FilterPanel({ open, onClose, count, onClear, children }: { open: boolean; onClose: () => void; count: number; onClear: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // Ao sair da página, o painel fecha (as páginas ficam guardadas escondidas).
  useLayoutEffect(() => {
    const d = ref.current;
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label="Filtros"
      className="fixed inset-0 m-0 mt-auto max-h-[88svh] w-full max-w-none overflow-hidden rounded-t-[14px] border-t border-line bg-tinta p-0 text-osso backdrop:bg-black/60 lg:mt-0 lg:ml-auto lg:h-full lg:max-h-none lg:w-[420px] lg:rounded-none lg:border-t-0 lg:border-l"
    >
      <div className="flex max-h-[inherit] flex-col lg:h-full">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-bold">Filtros</h2>
          <button onClick={onClose} aria-label="Fechar filtros" className="grid size-10 place-items-center rounded-full hover:text-bronze">
            <CloseIcon />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-6">{children}</div>
        <div className="flex gap-3 border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button onClick={onClear} className="h-12 flex-1 rounded-full border border-borda font-medium hover:border-bronze">Limpar</button>
          <button onClick={onClose} className="h-12 flex-[2] rounded-full bg-bronze font-bold text-tinta">
            Ver {count} {count === 1 ? "opção" : "opções"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
