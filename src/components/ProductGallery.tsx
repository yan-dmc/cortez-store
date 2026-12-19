"use client";

// Galeria da página do produto.
// Celular: as imagens passam com o dedo (a próxima aparece na borda).
// Computador: grade de 2 colunas, como nas lojas de moda.
// Tocar ou clicar numa imagem abre a tela cheia.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ColorVariant, Product } from "@/lib/types";
import { ArrowRight, CloseIcon } from "./Icons";
import { ProductImage, viewLabels, viewsFor } from "./ProductImage";

const SIZES = "(min-width: 1280px) 30vw, (min-width: 1024px) 27vw, 86vw";

export function ProductGallery({ product, color }: { product: Product; color: ColorVariant }) {
  const views = viewsFor(color);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);

  // Qual imagem está na tela (só importa no celular).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setIndex(Number((e.target as HTMLElement).dataset.i));
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-i]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  function go(i: number) {
    const slide = track.current?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    track.current?.scrollTo({ left: (slide?.offsetLeft ?? 0) - 20, behavior: "smooth" });
  }

  return (
    <div className="relative">
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto px-5 lg:grid lg:grid-cols-2 lg:gap-2 lg:overflow-visible lg:px-0"
      >
        {views.map((v, i) => (
          <button
            key={v}
            data-i={i}
            onClick={() => setOpen(i)}
            aria-label={`Ampliar imagem: ${viewLabels[v].toLowerCase()}`}
            className="group relative w-[86%] shrink-0 snap-start overflow-hidden rounded-[2px] last:snap-end lg:w-auto lg:cursor-zoom-in"
          >
            <ProductImage
              product={product}
              color={color}
              view={v}
              sizes={SIZES}
              preload={i === 0}
              decorative
              className="transition-transform duration-700 lg:group-hover:scale-[1.03]"
            />
            <span className="absolute bottom-3 left-3 hidden rounded-full bg-tinta/80 px-2.5 py-1 text-[12.5px] backdrop-blur lg:block lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100">
              {viewLabels[v]}
            </span>
          </button>
        ))}
      </div>

      {/* Celular: nome da vista e pontos */}
      <div className="page-x mt-3 flex items-center justify-between lg:hidden">
        <span className="text-[13.5px] text-cinza" aria-live="polite">
          {viewLabels[views[index]]} · {index + 1} de {views.length}
        </span>
        <div className="flex gap-1.5">
          {views.map((v, i) => (
            <button
              key={v}
              onClick={() => go(i)}
              aria-label={`Ver ${viewLabels[v].toLowerCase()}`}
              aria-current={i === index}
              className="grid size-6 place-items-center"
            >
              <span className={`block h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-bronze" : "w-1.5 bg-borda"}`} />
            </button>
          ))}
        </div>
      </div>

      <Lightbox product={product} color={color} start={open} onClose={() => setOpen(null)} />
    </div>
  );
}

function Lightbox({ product, color, start, onClose }: { product: Product; color: ColorVariant; start: number | null; onClose: () => void }) {
  const views = viewsFor(color);
  const ref = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (start !== null && !d.open) {
      d.showModal();
      const t = track.current;
      if (t) t.scrollLeft = start * t.clientWidth;
      setIndex(start);
    }
    if (start === null && d.open) d.close();
  }, [start]);

  // Ao sair da página, a tela cheia fecha (as páginas ficam guardadas escondidas).
  useLayoutEffect(() => {
    const d = ref.current;
    return () => d?.close();
  }, []);

  function go(i: number) {
    const t = track.current;
    if (!t) return;
    const next = (i + views.length) % views.length;
    t.scrollTo({ left: next * t.clientWidth, behavior: "smooth" });
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      aria-label={`Imagens da ${product.name} ${color.name}`}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-tinta p-0 text-osso backdrop:bg-black"
    >
      <div
        ref={track}
        onScroll={(e) => {
          const t = e.currentTarget;
          setIndex(Math.round(t.scrollLeft / t.clientWidth));
        }}
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
      >
        {views.map((v) => (
          <div key={v} className="grid h-full w-full shrink-0 snap-center place-items-center p-0 sm:p-6">
            <div className="aspect-[4/5] max-h-full w-full sm:h-full sm:w-auto">
              <ProductImage product={product} color={color} view={v} sizes="(min-width: 640px) 75vh, 100vw" className="size-full" />
            </div>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
        <span className="rounded-full bg-tinta/80 px-3 py-1.5 text-[14px] backdrop-blur">
          {viewLabels[views[index] ?? "front"]} · {index + 1} de {views.length}
        </span>
        <button
          onClick={() => ref.current?.close()}
          aria-label="Fechar"
          className="pointer-events-auto grid size-12 place-items-center rounded-full bg-tinta/80 backdrop-blur hover:text-bronze"
        >
          <CloseIcon />
        </button>
      </div>
      <button
        onClick={() => go(index - 1)}
        aria-label="Imagem anterior"
        className="absolute top-1/2 left-4 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-tinta/80 backdrop-blur hover:text-bronze sm:grid"
      >
        <ArrowRight className="rotate-180" />
      </button>
      <button
        onClick={() => go(index + 1)}
        aria-label="Próxima imagem"
        className="absolute top-1/2 right-4 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-tinta/80 backdrop-blur hover:text-bronze sm:grid"
      >
        <ArrowRight />
      </button>
    </dialog>
  );
}
