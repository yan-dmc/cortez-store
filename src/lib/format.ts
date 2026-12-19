import { policies } from "./policies";

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatPrice(cents: number) {
  return brl.format(cents / 100);
}

// "ou 3x de R$ 33,30 sem juros"
export function installmentText(cents: number) {
  const n = policies.installments;
  if (n <= 1) return "à vista no Pix ou no cartão";
  return `ou ${n}x de ${formatPrice(Math.ceil(cents / n))} sem juros`;
}

// "3 a 7 dias úteis"
export function daysText(min: number, max: number) {
  return min === max ? `${min} dias úteis` : `${min} a ${max} dias úteis`;
}
