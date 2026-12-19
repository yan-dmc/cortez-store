// Funções puras sobre a lista de produtos. Não acessam o banco, então
// podem rodar no servidor e no navegador (vitrine, Roda, sacola).

import type { Product, Variant } from "./types";

// Cada cor de cada camiseta vira um item da vitrine.
export function toVariants(products: Product[]): Variant[] {
  return products.flatMap((product) => product.colors.map((color) => ({ product, color })));
}

export function totalStock(product: Product) {
  return product.sizes.reduce((n, s) => n + (product.stock[s] ?? 0), 0);
}

// As mais vendidas, alternando camisetas e cores (uma cor de cada por vez).
export function bestSellers(products: Product[], count: number): Variant[] {
  const sorted = [...products].sort((a, b) => b.popularity - a.popularity);
  const out: Variant[] = [];
  for (let round = 0; out.length < count && round < 10; round++) {
    for (const p of sorted) {
      const color = p.colors[round];
      if (color && out.length < count) out.push({ product: p, color });
    }
  }
  return out;
}

// Cores que a loja tem hoje (sem repetir o nome), na ordem em que aparecem.
// "hidden" são as cores escondidas do filtro no painel (/admin/filtros).
export function availableColors(products: Product[], hidden: string[] = []) {
  const seen = new Map<string, { name: string; hex: string; count: number }>();
  for (const p of products) {
    if (totalStock(p) <= 0) continue;
    for (const c of p.colors) {
      if (hidden.includes(c.name)) continue;
      const cur = seen.get(c.name);
      if (cur) cur.count += 1;
      else seen.set(c.name, { name: c.name, hex: c.hex, count: 1 });
    }
  }
  return [...seen.values()];
}

export function lowestPrice(products: Product[]) {
  return Math.min(...products.map((p) => p.priceCents));
}
