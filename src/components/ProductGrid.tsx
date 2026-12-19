"use client";

// Vitrine com os filtros "mais populares" e "mais recentes".
// A ordenação acontece no navegador, porque a lista é pequena.
// O filtro por roda de cores entra aqui depois, usando o campo "hex".

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

type Sort = "popular" | "recent";

export function ProductGrid({ products, limit }: { products: Product[]; limit?: number }) {
  const [sort, setSort] = useState<Sort>("popular");

  const sorted = useMemo(() => {
    const list = [...products].sort((a, b) =>
      sort === "popular"
        ? b.popularity - a.popularity
        : b.createdAt.localeCompare(a.createdAt),
    );
    return limit ? list.slice(0, limit) : list;
  }, [products, sort, limit]);

  return (
    <div>
      <div className="mb-6 flex gap-4 text-sm">
        {(
          [
            ["popular", "Mais populares"],
            ["recent", "Mais recentes"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setSort(value)}
            aria-pressed={sort === value}
            className={
              sort === value
                ? "border-b border-cream pb-1 text-cream"
                : "pb-1 text-cream/50 hover:text-cream"
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
        {sorted.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
