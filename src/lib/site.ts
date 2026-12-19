// Dados de contato e da empresa, num lugar só.
// Os que vêm de variáveis de ambiente ficam no .env.local (veja .env.example)
// e só aparecem no site quando estão preenchidos.
export const site = {
  name: "Cortez Store",
  tagline: "Escolha a sua armadura.",
  description: "Camisetas masculinas com presença e identidade. Frete para todo o Brasil, Pix ou cartão e troca fácil.",
  instagramUrl: "https://www.instagram.com/cortezstore/",
  instagramHandle: "@cortezstore",
  // Número com DDI e DDD, só dígitos, ex.: 5585999999999.
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  // Horário de atendimento, ex.: "Seg. a sex., 9h às 18h".
  serviceHours: process.env.NEXT_PUBLIC_SERVICE_HOURS ?? "",
  // Razão social e CNPJ: a lei do e-commerce (Decreto 7.962/2013) pede que
  // apareçam no site. Preencha antes de começar a vender.
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME ?? "",
  cnpj: process.env.NEXT_PUBLIC_CNPJ ?? "",
  // Endereço para retirada. Vazio = loja só online (sem opção de retirar).
  pickupAddress: process.env.NEXT_PUBLIC_STORE_ADDRESS ?? "",
};

export function whatsappLink(message: string) {
  const text = encodeURIComponent(message);
  return site.whatsappNumber
    ? `https://wa.me/${site.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}
