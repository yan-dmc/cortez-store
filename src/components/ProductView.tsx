"use client";

// Página do produto. A ordem segue o que a pessoa precisa para decidir:
// ver a peça, saber o preço, escolher cor e tamanho, comprar. Logo abaixo,
// o que tira as dúvidas: frete pelo CEP, trocas, tecido e medidas.
// No celular, uma barra fixa deixa o "Adicionar à sacola" sempre à mão.

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatPrice, installmentText } from "@/lib/format";
import { policies } from "@/lib/policies";
import { missingForFreeShipping } from "@/lib/shipping";
import { whatsappLink } from "@/lib/site";
import type { ColorVariant, Product } from "@/lib/types";
import { useCart } from "./CartProvider";
import { ChatIcon, CheckIcon, ExchangeIcon, PixIcon, ShieldIcon, TruckIcon } from "./Icons";
import { ProductGallery } from "./ProductGallery";
import { ProductImage } from "./ProductImage";
import { fitLabel } from "./ProductCard";
import { ShippingEstimator } from "./ShippingEstimator";
import { SizeCompare } from "./SizeCompare";
import { SizeTable } from "./SizeTable";

const LOW_STOCK = 3;

type Props = {
  product: Product;
  badge?: string; // ex.: "Mais vendida", "Novo"
};

export function ProductView({ product, badge }: Props) {
  const { add, totalCents } = useCart();
  const [color, setColor] = useState<ColorVariant>(product.colors[0]);
  const [size, setSize] = useState<string | null>(null);
  const [sizeMissing, setSizeMissing] = useState(false);
  const [added, setAdded] = useState<{ color: ColorVariant; size: string } | null>(null);
  const [showBar, setShowBar] = useState(false);
  const [measuresOpen, setMeasuresOpen] = useState(false);
  const sizeRef = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);
  const sizeLabelId = useId();
  const sizeMsgId = useId();

  // A vitrine manda a cor pela URL (?cor=Osso). useLayoutEffect troca a cor
  // antes de a página aparecer, sem piscar a cor errada.
  useLayoutEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("cor");
    const found = product.colors.find((c) => c.name === wanted);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê a cor da URL ao abrir
    if (found) setColor(found);
  }, [product.colors]);

  // Barra fixa do celular: aparece quando o botão de comprar sai da tela
  // por cima, e some quando chega no rodapé.
  useEffect(() => {
    const cta = buyRef.current;
    const footer = document.querySelector("footer");
    let ctaAbove = false;
    let footerVisible = false;
    const update = () => setShowBar(ctaAbove && !footerVisible);
    // A área observada se estende para baixo: o botão só "sai" quando passa
    // do topo, mesmo que a pessoa volte ao início de uma vez.
    const ctaObserver = new IntersectionObserver(
      ([e]) => {
        ctaAbove = !e.isIntersecting;
        update();
      },
      { rootMargin: "0px 0px 100000px 0px" },
    );
    const footerObserver = new IntersectionObserver(([e]) => {
      footerVisible = e.isIntersecting;
      update();
    });
    if (cta) ctaObserver.observe(cta);
    if (footer) footerObserver.observe(footer);
    return () => {
      ctaObserver.disconnect();
      footerObserver.disconnect();
    };
  }, []);

  function pickColor(c: ColorVariant) {
    setColor(c);
    setAdded(null);
    // Atualiza o endereço: quem copiar o link abre na mesma cor.
    const url = new URL(window.location.href);
    url.searchParams.set("cor", c.name);
    window.history.replaceState(null, "", url);
  }

  function pickSize(s: string) {
    setSize(s);
    setSizeMissing(false);
    setAdded(null);
  }

  const stock = size ? (product.stock[size] ?? 0) : null;
  const soldOutSizes = product.sizes.filter((s) => (product.stock[s] ?? 0) <= 0);
  const allSoldOut = soldOutSizes.length === product.sizes.length;

  function handleAdd() {
    if (!size) {
      setSizeMissing(true);
      sizeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      sizeRef.current?.querySelector<HTMLButtonElement>("button:not([aria-disabled='true'])")?.focus({ preventScroll: true });
      return;
    }
    if (!stock) return;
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
    setAdded({ color, size });
  }

  const notifyLink = (s: string) => whatsappLink(`Olá! Me avisem quando a ${product.name} ${color.name} voltar no tamanho ${s}.`);
  const helpLink = whatsappLink(`Olá! Tenho uma dúvida sobre a camiseta ${product.name}, cor ${color.name}${size ? `, tamanho ${size}` : ""}.`);
  const missing = missingForFreeShipping(totalCents);

  return (
    <>
      <div className="grid gap-6 pb-16 lg:page-x lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12 lg:pt-6 xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-16">
        {/* Galeria (no celular ocupa a largura toda) */}
        <div className="min-w-0 pt-4 lg:pt-0">
          <ProductGallery key={color.name} product={product} color={color} />
        </div>

        {/* Informações e compra */}
        <div className="page-x lg:sticky lg:top-[100px] lg:self-start lg:px-0">
          <nav aria-label="Caminho" className="hidden text-[14px] text-cinza lg:block">
            <Link href="/camisetas" className="hover:text-bronze">Camisetas</Link>
            <span className="mx-2" aria-hidden>/</span>
            <span className="text-osso">{product.name}</span>
          </nav>

          <div className="lg:mt-4">
            {badge && <p className="mb-2 text-[12.5px] font-bold tracking-[.2em] text-bronze uppercase">{badge}</p>}
            <h1 className="font-display text-[42px] leading-none font-semibold sm:text-[52px]">{product.name}</h1>
            <p className="mt-2 text-cinza">
              Camiseta {fitLabel(product.fit).toLowerCase()} · {color.name}
            </p>
          </div>

          <div className="mt-4">
            <p className="text-[28px] leading-none font-bold">{formatPrice(product.priceCents)}</p>
            <p className="mt-1.5 text-[15px] text-cinza">{installmentText(product.priceCents)} · ou à vista no Pix</p>
          </div>

          {/* Cor */}
          <div className="mt-7" role="radiogroup" aria-label="Cor">
            <p className="text-[15px]">
              Cor: <span className="font-bold">{color.name}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  role="radio"
                  aria-checked={c.name === color.name}
                  onClick={() => pickColor(c)}
                  title={c.name}
                  className={`size-12 rounded-full p-[3px] transition ${
                    c.name === color.name ? "ring-2 ring-bronze" : "ring-1 ring-borda hover:ring-osso/60"
                  }`}
                >
                  <span className="block size-full rounded-full border border-black/25" style={{ background: c.hex }} />
                  <span className="sr-only">{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tamanho */}
          <div ref={sizeRef} className="mt-7 scroll-mt-28">
            <div className="flex items-baseline justify-between gap-3">
              <p id={sizeLabelId} className="text-[15px]">
                Tamanho{size && <>: <span className="font-bold">{size}</span></>}
              </p>
              <a
                href="#medidas"
                onClick={() => setMeasuresOpen(true)}
                className="text-[14px] text-bronze underline underline-offset-4"
              >
                Tabela de medidas
              </a>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2" role="radiogroup" aria-labelledby={sizeLabelId} aria-describedby={sizeMsgId}>
              {product.sizes.map((s) => {
                const out = (product.stock[s] ?? 0) <= 0;
                return (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={size === s}
                    onClick={() => pickSize(s)}
                    aria-label={out ? `${s}, esgotado` : s}
                    className={`h-12 rounded-[2px] text-[16px] transition ${
                      size === s
                        ? out
                          ? "border border-bronze text-cinza line-through"
                          : "bg-osso font-bold text-tinta"
                        : out
                          ? "border border-line text-cinza/50 line-through"
                          : sizeMissing
                            ? "border border-bronze/70 hover:border-bronze"
                            : "border border-borda hover:border-osso/70"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            <div id={sizeMsgId} className="mt-2.5 min-h-[22px] text-[14px]" aria-live="polite">
              {sizeMissing && !size ? (
                <p className="font-bold text-bronze">Escolha um tamanho para continuar.</p>
              ) : size && stock === 0 ? (
                <p className="text-cinza">
                  {size} esgotado.{" "}
                  <a href={notifyLink(size)} target="_blank" rel="noopener noreferrer" className="text-bronze underline underline-offset-4">
                    Avise-me quando voltar
                  </a>
                </p>
              ) : size && stock !== null && stock <= LOW_STOCK ? (
                <p className="font-bold text-bronze">Últimas {stock} unidades no {size}.</p>
              ) : (
                <p className="text-cinza">{shortFit(product)}</p>
              )}
            </div>
          </div>

          {/* Comprar */}
          <div ref={buyRef} className="mt-4">
            {allSoldOut ? (
              <a
                href={notifyLink(product.sizes.join(", "))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-14 w-full items-center justify-center rounded-full border border-bronze font-bold text-bronze"
              >
                Esgotada · avise-me quando voltar
              </a>
            ) : (
              <button
                onClick={handleAdd}
                disabled={size !== null && !stock}
                className="h-14 w-full rounded-full bg-bronze text-[17px] font-bold text-tinta transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {size && !stock ? "Tamanho esgotado" : "Adicionar à sacola"}
              </button>
            )}
          </div>

          {added && (
            <div role="status" className="mt-4 flex gap-4 rounded-[2px] border border-bronze/50 bg-pedra p-3.5">
              <div className="w-16 shrink-0 overflow-hidden rounded-[2px]">
                <ProductImage product={product} color={added.color} sizes="64px" decorative />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-bold">
                  <CheckIcon size={18} className="text-bronze" /> Na sua sacola
                </p>
                <p className="text-[14px] text-cinza">
                  {product.name} {added.color.name} · {added.size}
                </p>
                <p className="mt-1 text-[13.5px] text-cinza">
                  {missing > 0 ? `Faltam ${formatPrice(missing)} para o frete grátis.` : "Seu pedido já tem frete grátis."}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Link href="/carrinho" className="inline-flex h-10 items-center rounded-full bg-osso px-5 text-[14.5px] font-bold text-tinta">
                    Ver sacola e pagar
                  </Link>
                  <button onClick={() => setAdded(null)} className="text-[14.5px] text-cinza underline underline-offset-4 hover:text-osso">
                    Continuar comprando
                  </button>
                </div>
              </div>
            </div>
          )}

          <a
            href={helpLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 text-[15px] text-cinza hover:text-osso"
          >
            <ChatIcon size={18} /> Dúvida no tamanho? Chame no WhatsApp
          </a>

          <div className="mt-7 border-t border-line pt-6">
            <ShippingEstimator subtotalCents={product.priceCents} />
          </div>

          <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-6 text-[14px]">
            <Perk icon={<TruckIcon size={20} />} title="Envio rápido" text={`Postado em até ${policies.dispatchDays} dias úteis`} />
            <Perk
              icon={<ExchangeIcon size={20} />}
              title={`Troca em ${policies.exchangeDays} dias`}
              text={policies.firstExchangeFree ? "A primeira é por nossa conta" : "Tamanho ou cor"}
            />
            <Perk icon={<ShieldIcon size={20} />} title="Compra segura" text="Pagamento pelo Mercado Pago" />
            <Perk icon={<PixIcon size={20} />} title={`Pix ou ${policies.installments}x`} text="Sem juros no cartão" />
          </ul>

          {/* Detalhes */}
          <div className="mt-7 border-t border-line">
            <Section title="Descrição" defaultOpen>
              <p>{product.description}</p>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[15px]">
                <dt className="text-cinza">Modelagem</dt>
                <dd>{fitLabel(product.fit)}</dd>
                {product.composition && (
                  <>
                    <dt className="text-cinza">Tecido</dt>
                    <dd>{product.composition}</dd>
                  </>
                )}
                {product.fabric && (
                  <>
                    <dt className="text-cinza">Malha</dt>
                    <dd>{product.fabric}</dd>
                  </>
                )}
              </dl>
            </Section>
            <Section id="medidas" title="Medidas e caimento" open={measuresOpen} onToggle={setMeasuresOpen}>
              <p>{product.fitNote || shortFit(product)}</p>
              <div className="mt-4">
                <SizeTable product={product} highlight={size} />
              </div>
              <p className="mt-2 text-[13.5px] text-cinza">
                Medidas da peça estendida. Largura de uma axila à outra; comprimento do ombro até a barra.{" "}
                <Link href="/medidas" className="underline underline-offset-4 hover:text-osso">Guia completo</Link>
              </p>
              <div className="mt-4">
                <SizeCompare product={product} onPick={(s) => { pickSize(s); sizeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }} />
              </div>
            </Section>
            {(product.composition || product.fabric || product.care.length > 0) && (
              <Section title="Tecido e cuidados">
                {(product.composition || product.fabric) && (
                  <p>{[product.composition, product.fabric && lowerFirst(product.fabric)].filter(Boolean).join(", ")}.</p>
                )}
                <ul className="mt-3 space-y-1.5">
                  {product.care.map((c) => (
                    <li key={c} className="flex gap-2.5">
                      <span className="mt-2 size-1.5 shrink-0 rotate-45 bg-bronze" aria-hidden />
                      {c}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            <Section title="Entrega, trocas e devoluções">
              <ul className="space-y-2.5">
                <li>Enviamos para todo o Brasil. O pedido é postado em até {policies.dispatchDays} dias úteis depois do pagamento aprovado.</li>
                {policies.freeShippingFromCents > 0 && <li>Frete grátis em compras a partir de {formatPrice(policies.freeShippingFromCents)}.</li>}
                <li>
                  Não serviu? Você tem {policies.exchangeDays} dias para trocar o tamanho ou a cor
                  {policies.firstExchangeFree ? ", e a primeira troca é por nossa conta" : ""}.
                </li>
                <li>Se desistir da compra, pode devolver em até {policies.returnDays} dias após receber e receber o valor de volta.</li>
              </ul>
              <Link href="/ajuda#trocas" className="mt-3 inline-block text-bronze underline underline-offset-4">
                Ver política de trocas e devoluções
              </Link>
            </Section>
          </div>
        </div>
      </div>

      {/* Barra fixa do celular, acima da navegação de baixo */}
      <div
        inert={!showBar}
        className={`fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-tinta/95 backdrop-blur transition-transform duration-300 lg:hidden ${
          showBar ? "translate-y-0" : "pointer-events-none translate-y-[calc(100%+80px)]"
        }`}
      >
        <div className="page-x flex h-[68px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">
              {product.name} · {color.name}
            </p>
            <p className="text-[13.5px] text-cinza">
              {formatPrice(product.priceCents)}
              {size ? ` · tamanho ${size}` : ""}
            </p>
          </div>
          {!allSoldOut && (
            <button
              onClick={handleAdd}
              disabled={size !== null && !stock}
              className="h-12 shrink-0 rounded-full bg-bronze px-5 text-[15px] font-bold text-tinta disabled:opacity-45"
            >
              {added ? "Adicionada ✓" : size ? "Adicionar" : "Escolher tamanho"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function Perk({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <li className="flex gap-2.5">
      <span className="mt-0.5 shrink-0 text-bronze">{icon}</span>
      <span>
        <span className="block font-bold">{title}</span>
        <span className="text-cinza">{text}</span>
      </span>
    </li>
  );
}

// Seção que abre e fecha (<details>): o conteúdo continua na página para
// buscadores e leitores de tela.
function Section({
  id,
  title,
  defaultOpen,
  open,
  onToggle,
  children,
}: {
  id?: string;
  title: string;
  defaultOpen?: boolean;
  open?: boolean;
  onToggle?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const controlled = open !== undefined;
  return (
    <details
      id={id}
      open={controlled ? open : defaultOpen}
      onToggle={(e) => onToggle?.(e.currentTarget.open)}
      className="group scroll-mt-28 border-b border-line"
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold">
        {title}
        <span className="text-[22px] leading-none font-normal text-bronze transition-transform group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="pb-6 text-[15.5px] leading-relaxed text-osso/90">{children}</div>
    </details>
  );
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// Uma linha sobre o caimento, para ficar logo abaixo dos tamanhos.
function shortFit(product: Product) {
  return product.fit === "oversized"
    ? "Oversized: mais larga e comprida. Na dúvida, fique no seu tamanho."
    : "Regular: rente ao corpo, sem apertar. Escolha o seu tamanho de sempre.";
}
