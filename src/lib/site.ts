// Dados de contato e da marca, num lugar só.
export const site = {
  name: "Cortez Store",
  description: "Camisetas masculinas com caimento oversized e regular.",
  instagramUrl: "https://www.instagram.com/cortezstore/",
  // Número com DDI e DDD, só dígitos, ex.: 5511999999999. Defina em .env.local.
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
};

export function whatsappLink(message: string) {
  const text = encodeURIComponent(message);
  return site.whatsappNumber
    ? `https://wa.me/${site.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}
