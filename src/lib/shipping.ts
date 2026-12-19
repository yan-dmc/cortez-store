// Frete pelo CEP: descobre o estado pelo número do CEP e cobra o valor da
// região. Roda no navegador (para mostrar o frete antes de pagar) e no
// servidor (para cobrar o mesmo valor no Mercado Pago).
//
// ATENÇÃO: preços e prazos são PROVISÓRIOS. Troque pelos da sua
// transportadora (Correios, Melhor Envio...) antes de lançar.

import { policies } from "./policies";

export type Region = "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul";

// Preço e prazo de viagem (dias úteis) por região de destino.
export const shippingTable: Record<Region, { priceCents: number; minDays: number; maxDays: number }> = {
  Nordeste: { priceCents: 1890, minDays: 3, maxDays: 7 },
  Sudeste: { priceCents: 2190, minDays: 4, maxDays: 8 },
  "Centro-Oeste": { priceCents: 2290, minDays: 4, maxDays: 9 },
  Sul: { priceCents: 2490, minDays: 5, maxDays: 10 },
  Norte: { priceCents: 2790, minDays: 6, maxDays: 12 },
};

const regionOf: Record<string, Region> = {
  AC: "Norte", AP: "Norte", AM: "Norte", PA: "Norte", RO: "Norte", RR: "Norte", TO: "Norte",
  AL: "Nordeste", BA: "Nordeste", CE: "Nordeste", MA: "Nordeste", PB: "Nordeste", PE: "Nordeste", PI: "Nordeste", RN: "Nordeste", SE: "Nordeste",
  DF: "Centro-Oeste", GO: "Centro-Oeste", MT: "Centro-Oeste", MS: "Centro-Oeste",
  ES: "Sudeste", MG: "Sudeste", RJ: "Sudeste", SP: "Sudeste",
  PR: "Sul", RS: "Sul", SC: "Sul",
};

// Faixas de CEP (5 primeiros dígitos) de cada estado, segundo os Correios.
const ranges: [number, number, string][] = [
  [1000, 19999, "SP"], [20000, 28999, "RJ"], [29000, 29999, "ES"], [30000, 39999, "MG"],
  [40000, 48999, "BA"], [49000, 49999, "SE"], [50000, 56999, "PE"], [57000, 57999, "AL"],
  [58000, 58999, "PB"], [59000, 59999, "RN"], [60000, 63999, "CE"], [64000, 64999, "PI"],
  [65000, 65999, "MA"], [66000, 68899, "PA"], [68900, 68999, "AP"], [69000, 69299, "AM"],
  [69300, 69399, "RR"], [69400, 69899, "AM"], [69900, 69999, "AC"], [70000, 72799, "DF"],
  [72800, 72999, "GO"], [73000, 73699, "DF"], [73700, 76799, "GO"], [76800, 76999, "RO"],
  [77000, 77999, "TO"], [78000, 78899, "MT"], [78900, 78999, "RO"], [79000, 79999, "MS"],
  [80000, 87999, "PR"], [88000, 89999, "SC"], [90000, 99999, "RS"],
];

export function cepDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 8);
}

// 60150160 -> 60150-160
export function formatCep(value: string) {
  const d = cepDigits(value);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function ufFromCep(cep: string): string | null {
  const d = cepDigits(cep);
  if (d.length !== 8) return null;
  const prefix = Number(d.slice(0, 5));
  return ranges.find(([from, to]) => prefix >= from && prefix <= to)?.[2] ?? null;
}

export type ShippingQuote = {
  uf: string;
  region: Region;
  priceCents: number; // já com o frete grátis aplicado
  fullPriceCents: number;
  free: boolean;
  minDays: number; // dias úteis, contando a postagem
  maxDays: number;
};

export function quoteShipping(cep: string, subtotalCents: number): ShippingQuote | null {
  const uf = ufFromCep(cep);
  if (!uf) return null;
  const region = regionOf[uf];
  const row = shippingTable[region];
  const free = policies.freeShippingFromCents > 0 && subtotalCents >= policies.freeShippingFromCents;
  return {
    uf,
    region,
    priceCents: free ? 0 : row.priceCents,
    fullPriceCents: row.priceCents,
    free,
    minDays: row.minDays + policies.dispatchDays,
    maxDays: row.maxDays + policies.dispatchDays,
  };
}

// Quanto falta para o frete grátis (0 = já tem ou está desligado).
export function missingForFreeShipping(subtotalCents: number) {
  if (policies.freeShippingFromCents <= 0) return 0;
  return Math.max(0, policies.freeShippingFromCents - subtotalCents);
}

// Menor e maior preço da tabela, para textos como "a partir de R$ 18,90".
export const cheapestShippingCents = Math.min(...Object.values(shippingTable).map((r) => r.priceCents));
