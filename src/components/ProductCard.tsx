import Link from "next/link";
import { formatPrice, installmentText } from "@/lib/format";
import { totalStock } from "@/lib/catalog";
import type { Variant } from "@/lib/types";
import { ProductImage } from "./ProductImage";

export function variantHref(v: Variant) {
  return `/camisetas/${v.product.slug}?cor=${encodeURIComponent(v.color.name)}`;
}

export const fitLabel = (fit: Variant["product"]["fit"]) => (fit === "oversized" ? "Oversized" : "Regular");

// Largura da imagem do card na grade (2 colunas no celular, 3 e depois 4).
export const CARD_SIZES = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw";

type Props = {
  variant: Variant;
  badge?: string; // ex.: "Novo"
  match?: number; // % de semelhança (Explorar)
  sizes?: string;
  preload?: boolean;
};

export function ProductCard({ variant, badge, match, sizes = CARD_SIZES, preload }: Props) {
  const { product, color } = variant;
  const stock = totalStock(product);
  const status = stock <= 0 ? "Esgotado" : stock <= 5 ? "Últimas unidades" : badge;
  const others = product.colors.filter((c) => c.name !== color.name);

  return (
    // prefetch: a página da camiseta é estática, então baixá-la antes do
    // clique sai barato e a troca de página fica instantânea.
    <Link href={variantHref(variant)} prefetch className="group block focus-visible:outline-none">
      <div className="relative overflow-hidden rounded-[2px] ring-bronze/70 transition group-hover:ring-1 group-focus-visible:ring-2">
        <ProductImage product={product} color={color} sizes={sizes} preload={preload} decorative />
        {/* No computador, passar o mouse mostra as costas. */}
        <div className="absolute inset-0 hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 lg:block">
          <ProductImage product={product} color={color} view="back" sizes={sizes} decorative />
        </div>
        {status && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-tinta/85 px-2.5 py-1 text-[12px] font-bold tracking-wide text-osso backdrop-blur">
            {status}
          </span>
        )}
        {match !== undefined && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-tinta/85 px-2.5 py-1 text-[12px] font-bold text-bronze">{match}%</span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <h3 className="font-display text-[22px] leading-none font-semibold sm:text-[24px]">{product.name}</h3>
        {others.length > 0 && (
          <span className="mt-0.5 flex shrink-0 items-center gap-1" aria-label={`Também em ${others.map((c) => c.name).join(", ")}`}>
            {others.slice(0, 3).map((c) => (
              <span key={c.name} className="size-3 rounded-full border border-[#5A5348]" style={{ background: c.hex }} />
            ))}
            {others.length > 3 && <span className="text-[12px] text-cinza">+{others.length - 3}</span>}
          </span>
        )}
      </div>
      <p className="mt-1 text-[14px] text-cinza">
        {color.name} · {fitLabel(product.fit)}
      </p>
      <p className="mt-1.5 text-[17px] font-bold">{formatPrice(product.priceCents)}</p>
      <p className="text-[13px] text-cinza">{installmentText(product.priceCents)}</p>
    </Link>
  );
}
