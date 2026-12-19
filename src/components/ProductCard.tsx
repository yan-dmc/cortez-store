import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Variant } from "@/lib/types";
import { Shirt } from "./Shirt";

export function variantHref(v: Variant) {
  return `/camisetas/${v.product.slug}?cor=${encodeURIComponent(v.color.name)}`;
}

export function ProductCard({ variant, match }: { variant: Variant; match?: number }) {
  const { product, color } = variant;
  const sizes = product.sizes;
  return (
    <Link href={variantHref(variant)} className="group block">
      <div className="relative grid aspect-[5/6] place-items-center rounded-[2px] border border-line bg-card p-5 transition group-hover:border-bronze/60">
        {match !== undefined && <span className="absolute top-3 left-3 text-[15px] font-bold text-bronze">{match}%</span>}
        <Shirt color={color.hex} label={`${product.name} ${color.name}`} className="w-full drop-shadow-[0_16px_16px_rgba(0,0,0,.55)]" />
      </div>
      <h3 className="mt-4 font-display text-[28px] leading-none font-semibold">{product.name}</h3>
      <p className="mt-1.5 text-[15px] text-cinza">
        {color.name} · {product.fit === "oversized" ? "Oversized" : "Regular"} · {sizes[0]} ao {sizes[sizes.length - 1]}
      </p>
      <p className="mt-1 font-bold">{formatPrice(product.priceCents)}</p>
    </Link>
  );
}
