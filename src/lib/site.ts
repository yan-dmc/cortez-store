// Dados de contato e da marca, num lugar só.
export const site = {
  name: "Cortez Store",
  description: "Camisetas masculinas. Veja cada peça de frente, de costas e no corpo antes de levar.",
  instagramUrl: "https://www.instagram.com/cortezstore/",
  instagramHandle: "@cortezstore",
  // Número com DDI e DDD, só dígitos, ex.: 5561999999999. Defina em .env.local.
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  // Endereço da loja física, para "Retire na loja" e "Como chegar".
  storeAddress: process.env.NEXT_PUBLIC_STORE_ADDRESS ?? "",
};

export function whatsappLink(message: string) {
  const text = encodeURIComponent(message);
  return site.whatsappNumber
    ? `https://wa.me/${site.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export function mapsLink() {
  return site.storeAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.storeAddress)}`
    : site.instagramUrl;
}
