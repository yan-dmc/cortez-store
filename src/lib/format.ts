const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatPrice(cents: number) {
  return brl.format(cents / 100);
}

// Parcelamento mostrado na página: até 3x sem juros (ajuste conforme o Mercado Pago).
export const MAX_INSTALLMENTS = 3;
