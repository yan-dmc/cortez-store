import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Shirt } from "./Shirt";

export function ProductCard({ product }: { product: Product }) {
  const main = product.colors[0];
  return (
    <Link href={`/camisetas/${product.slug}`} className="group block">
      <div className="flex aspect-[4/5] items-center justify-center rounded-sm bg-panel p-6 transition group-hover:bg-panel-hover">
        <Shirt color={main.hex} label={`${product.name} ${main.name}`} className="h-full w-full" />
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <p className="font-medium text-cream">{product.name}</p>
          <p className="text-xs text-cream/60">
            {product.fit === "oversized" ? "Oversized" : "Regular"} · {main.name}
          </p>
        </div>
        <p className="text-sm text-cream">{formatPrice(product.priceCents)}</p>
      </div>
    </Link>
  );
}
