"use client";

// Página do produto: galeria (frente, verso, no corpo, detalhe), cor,
// tamanho com estoque, sacola, WhatsApp, frete, o Espelho e a comparação
// de medidas. Tudo que depende da cor escolhida fica neste componente.

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, MAX_INSTALLMENTS } from "@/lib/format";
import { isLight } from "@/lib/color";
import { site, whatsappLink } from "@/lib/site";
import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";
import { Shirt, ShirtOnMannequin } from "./Shirt";
import { SizeCompare } from "./SizeCompare";
import { CepBox } from "./CepBox";

type View = "front" | "back" | "body" | "detail";
const views: { id: View; label: string }[] = [
  { id: "front", label: "Frente" },
  { id: "back", label: "Verso" },
  { id: "body", label: "No corpo" },
  { id: "detail", label: "Detalhe" },
];

const LOW_STOCK = 3;

export function ProductView({ product }: { product: Product }) {
  const { add } = useCart();
  const [color, setColor] = useState(product.colors[0]);
  const [view, setView] = useState<View>("front");
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  // A vitrine manda a cor pela URL (?cor=Preto).
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("cor");
    const found = product.colors.find((c) => c.name === wanted);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê a cor da URL uma vez
    if (found) setColor(found);
  }, [product.colors]);

  const stock = size ? (product.stock[size] ?? 0) : null;
  const soldOutSizes = product.sizes.filter((s) => (product.stock[s] ?? 0) <= 0);
  const fitLabel = product.fit === "oversized" ? "Oversized" : "Regular";

  function handleAdd() {
    if (!size || !stock) return;
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceCents: product.priceCents,
      fit: product.fit,
      color: color.name,
      colorHex: color.hex,
      size,
      quantity: 1,
    });
    setAdded(true);
  }

  const waMessage = `Olá! Quero a camiseta ${product.name}, cor ${color.name}${size ? `, tamanho ${size}` : ""}.`;

  return (
    <>
      <nav aria-label="Caminho" className="page-x pt-6 text-[15px] text-cinza">
        <Link href="/camisetas" className="hover:text-bronze">Camisetas</Link> /{" "}
        <Link href="/camisetas" className="hover:text-bronze">{fitLabel}</Link> /{" "}
        <span className="text-osso">{product.name}</span>
      </nav>

      <section className="page-x grid grid-cols-1 gap-10 pt-6 pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(360px,440px)] lg:gap-12">
        {/* Galeria */}
        <div className="flex min-w-0 flex-col-reverse gap-3 sm:flex-row sm:gap-4 lg:sticky lg:top-[100px] lg:self-start">
          <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-col sm:gap-3">
            {views.map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                aria-label={`Ver ${v.label.toLowerCase()}`}
                aria-pressed={view === v.id}
                className={`grid aspect-square place-items-center rounded-[2px] border bg-card p-2 sm:size-[84px] ${
                  view === v.id ? "border-bronze" : "border-line hover:border-[#5A5348]"
                }`}
              >
                <Thumb view={v.id} color={color.hex} />
              </button>
            ))}
          </div>
          <div className="relative grid aspect-square min-w-0 flex-1 place-items-center rounded-[2px] border border-line bg-card p-6 sm:aspect-auto sm:h-[min(560px,calc(100svh-180px))] sm:p-8">
            <span className="absolute top-4 left-4 text-[15px] text-cinza">{views.find((v) => v.id === view)?.label}</span>
            <MainView view={view} color={color.hex} name={`${product.name} ${color.name}`} />
          </div>
        </div>

        {/* Informações */}
        <div>
          <h1 className="font-display text-[48px] leading-none font-semibold sm:text-[56px] xl:text-[72px]">{product.name}</h1>
          <p className="mt-2 text-lg text-cinza">Camiseta {fitLabel.toLowerCase()}</p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-[32px] font-bold">{formatPrice(product.priceCents)}</span>
            <span className="text-cinza">ou {MAX_INSTALLMENTS}x sem juros</span>
          </div>

          <div className="mt-8 text-[17px]">
            Cor: <span className="font-bold">{color.name}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {product.colors.map((c) => (
              <button
                key={c.name}
                onClick={() => setColor(c)}
                aria-label={c.name}
                title={c.name}
                aria-pressed={c.name === color.name}
                className={`size-11 rounded-full ${c.name === color.name ? "border-[3px] border-bronze" : "border border-[#5A5348]"}`}
                style={{ background: c.hex }}
              />
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between text-[17px]">
            <span className="font-bold">Tamanho</span>
            <Link href="/medidas" className="text-[15px] text-bronze underline underline-offset-4">Guia de medidas</Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {product.sizes.map((s) => {
              const out = (product.stock[s] ?? 0) <= 0;
              return (
                <button
                  key={s}
                  onClick={() => { setSize(s); setAdded(false); }}
                  aria-pressed={size === s}
                  aria-label={out ? `${s}, esgotado` : s}
                  className={`h-14 min-w-14 rounded-[2px] px-3 text-[17px] ${
                    size === s
                      ? out ? "border border-bronze text-cinza line-through" : "bg-bronze font-bold text-tinta"
                      : out ? "border border-line text-cinza/60 line-through" : "border border-[#5A5348] hover:border-bronze"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
          {size && stock === 0 ? (
            <p className="mt-3 text-[15px] text-cinza">
              {size} esgotado.{" "}
              <a href={whatsappLink(`Olá! Me avisem quando a ${product.name} ${color.name} voltar no tamanho ${size}.`)} target="_blank" rel="noopener noreferrer" className="text-bronze underline underline-offset-4">
                Avise-me quando voltar
              </a>
            </p>
          ) : size && stock !== null && stock <= LOW_STOCK ? (
            <p className="mt-3 text-[15px] font-bold text-bronze">Restam {stock} no {size}.</p>
          ) : soldOutSizes.length > 0 && !size ? (
            <p className="mt-3 text-[15px] text-cinza">{soldOutSizes.join(", ")} esgotado.</p>
          ) : null}

          <button
            onClick={handleAdd}
            disabled={!size || !stock}
            className="mt-8 h-[60px] w-full rounded-full bg-bronze text-lg font-bold text-tinta hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {!size ? "Escolha um tamanho" : !stock ? "Tamanho esgotado" : "Adicionar à sacola"}
          </button>
          {added && (
            <p className="mt-3 text-center text-[15px]">
              Na sacola.{" "}
              <Link href="/carrinho" className="text-bronze underline underline-offset-4">Ver sacola</Link>
            </p>
          )}
          <a
            href={whatsappLink(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex h-[60px] w-full items-center justify-center rounded-full border border-[#5A5348] text-lg font-medium hover:border-bronze"
          >
            Comprar pelo WhatsApp
          </a>

          <div className="mt-8 border-t border-line pt-6">
            <CepBox />
          </div>

          <TrustList />
        </div>
      </section>

      {/* O Espelho */}
      <section className="border-t border-line">
        <div className="page-x grid items-center gap-12 py-20 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[48px] leading-none font-semibold lg:text-[72px]">O Espelho</h2>
            <p className="mt-5 max-w-md text-lg text-cinza">
              Gire a Roda e veja a {product.name} em outras cores, vestida. Em breve, com a sua própria foto.
            </p>
            <Link
              href={`/provador?cor=${encodeURIComponent(color.hex)}`}
              className="mt-8 inline-flex h-14 items-center rounded-full bg-bronze px-8 font-bold text-tinta hover:brightness-110"
            >
              Abrir o Provador da Roda
            </Link>
            <p className="mt-5 max-w-md text-[15px] text-cinza">É uma simulação: a cor na tela varia com o aparelho e a luz.</p>
          </div>
          <div className="flex items-center justify-center gap-3 sm:gap-6">
            <div className="grid aspect-[7/9] max-w-56 flex-1 place-items-center rounded-[2px] border border-line bg-card">
              <Silhouette />
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-bronze text-bronze" aria-hidden>→</span>
            <div className="grid aspect-[7/9] max-w-56 flex-1 place-items-center rounded-[2px] border border-bronze bg-pedra">
              <Silhouette shirt={color.hex} />
            </div>
          </div>
        </div>
      </section>

      {/* Compare com a que você já tem */}
      <section className="border-t border-line">
        <div className="page-x py-20">
          <SizeCompare product={product} initialSize={size} />
        </div>
      </section>
    </>
  );
}

function Thumb({ view, color }: { view: View; color: string }) {
  if (view === "body") return <ShirtOnMannequin color={color} className="h-full" />;
  if (view === "detail")
    return <Image src={`/brand/capacete-${isLight(color) ? "preto" : "branco"}.png`} alt="" width={148} height={160} className="w-9" />;
  return <Shirt color={color} view={view} className="w-full" />;
}

function MainView({ view, color, name }: { view: View; color: string; name: string }) {
  const cls = "max-h-full w-full max-w-[480px] drop-shadow-[0_24px_24px_rgba(0,0,0,.6)]";
  if (view === "body") return <ShirtOnMannequin color={color} className="h-full max-h-full" label={`${name}, no corpo`} />;
  if (view === "detail")
    return (
      <div className="grid aspect-square h-full max-h-[420px] max-w-full place-items-center rounded-full" style={{ background: color }}>
        <Image src={`/brand/capacete-${isLight(color) ? "preto" : "branco"}.png`} alt={`${name}, detalhe da estampa`} width={148} height={160} className="w-2/5" />
      </div>
    );
  return <Shirt color={color} view={view} className={cls} label={`${name}, ${view === "front" ? "frente" : "verso"}`} />;
}

// Pessoa ilustrada (não é foto real) usada no Espelho.
export function Silhouette({ shirt }: { shirt?: string }) {
  return (
    <svg viewBox="0 0 200 260" className="h-[85%] max-w-full" aria-hidden>
      <circle cx="100" cy="62" r="34" fill="#4A453B" />
      <rect x="88" y="92" width="24" height="22" fill="#4A453B" />
      {shirt ? (
        <g transform="translate(18 104) scale(.41)">
          <path
            d="M120 20L40 70L4 160L72 184L96 140V404Q200 416 304 404V140L328 184L396 160L360 70L280 20Q200 76 120 20Z"
            fill={shirt}
            stroke={isLight(shirt) ? "rgba(0,0,0,.3)" : "#7A7160"}
            strokeWidth="3"
          />
          <image href={`/brand/capacete-${isLight(shirt) ? "preto" : "branco"}.png`} x="182" y="112" width="96" height="104" />
        </g>
      ) : (
        <path d="M30 260 Q30 120 100 116 Q170 120 170 260Z" fill="#4A453B" />
      )}
    </svg>
  );
}

export function TrustList() {
  const items = [
    ["Troca fácil", "Não serviu? A primeira troca é por nossa conta."],
    ["Loja física", site.storeAddress ? `Retire ou troque em ${site.storeAddress}.` : "Retire ou troque na loja da Cortez."],
    ["Pix ou cartão", "Pagamento seguro pelo Mercado Pago."],
    ["Atendimento no WhatsApp", "Dúvida de tamanho? A conversa já abre com a peça."],
  ];
  return (
    <ul className="mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
      {items.map(([t, d]) => (
        <li key={t} className="flex gap-3">
          <span className="mt-1.5 size-2 shrink-0 rotate-45 bg-bronze" aria-hidden />
          <div>
            <div className="font-bold">{t}</div>
            <div className="text-[15px] text-cinza">{d}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
