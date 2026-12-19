// Regras comerciais da loja: parcelamento, trocas, prazos e frete grátis.
// Ficam aqui para que o site inteiro (produto, sacola, ajuda, rodapé e o
// pagamento no servidor) diga sempre a mesma coisa.
//
// ATENÇÃO: os valores abaixo são PROVISÓRIOS. Revise com os seus custos
// reais antes de lançar. A tabela de frete por região está em shipping.ts.

export const policies = {
  // Parcelas sem juros no cartão. Configure o mesmo no painel do Mercado Pago
  // (Seu negócio > Custos > Parcelamento), senão o cliente paga juros.
  installments: 3,
  // Prazo para trocar tamanho ou cor, contado do recebimento.
  exchangeDays: 30,
  // Direito de arrependimento em compras online: 7 dias, pela lei
  // (Código de Defesa do Consumidor, art. 49). Não diminua.
  returnDays: 7,
  // A primeira troca (tamanho ou cor) é por conta da loja: o frete de ida e volta.
  firstExchangeFree: true,
  // Dias úteis para separar e postar depois do pagamento aprovado.
  dispatchDays: 2,
  // Frete grátis a partir deste valor (em centavos). 0 desliga.
  freeShippingFromCents: 19900,
};

// Formas de pagamento aceitas no Checkout Pro do Mercado Pago.
export const paymentMethods = ["Pix", "Visa", "Mastercard", "Elo", "Hipercard", "American Express", "Boleto"];
