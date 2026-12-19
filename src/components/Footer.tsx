import Image from "next/image";
import Link from "next/link";
import { site, whatsappLink } from "@/lib/site";
import { InstagramIcon, ChatIcon } from "./Icons";
import { PaymentBadges } from "./PaymentBadges";

const columns = [
  {
    title: "Loja",
    links: [
      { href: "/camisetas", label: "Camisetas" },
      { href: "/explorar", label: "Explorar cores" },
      { href: "/medidas", label: "Guia de medidas" },
      { href: "/sobre", label: "Sobre a Cortez" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { href: "/ajuda#frete", label: "Frete e prazos" },
      { href: "/ajuda#trocas", label: "Trocas e devoluções" },
      { href: "/ajuda#pagamento", label: "Pagamento" },
      { href: "/ajuda#duvidas", label: "Dúvidas frequentes" },
      { href: "/conta", label: "Meus pedidos" },
    ],
  },
];

export function Footer() {
  const legal = [site.legalName, site.cnpj && `CNPJ ${site.cnpj}`].filter(Boolean).join(" · ");
  return (
    <footer className="border-t border-line">
      <div className="page-x grid gap-12 pt-14 pb-10 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div className="max-w-xs">
          <Image src="/brand/logo-dourado.png" alt="Cortez Store" width={410} height={284} className="h-20 w-auto" />
          <p className="mt-4 text-cinza">Camisetas masculinas. Escolha a sua armadura.</p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <div className="mb-3 text-[13px] font-bold tracking-[.14em] text-bronze uppercase">{c.title}</div>
            <ul className="space-y-2.5">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-bronze">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div id="contato-rodape">
          <div className="mb-3 text-[13px] font-bold tracking-[.14em] text-bronze uppercase">Fale com a gente</div>
          <ul className="space-y-2.5">
            <li>
              <a href={whatsappLink("Olá! Vim pelo site da Cortez Store.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-bronze">
                <ChatIcon size={18} /> WhatsApp
              </a>
            </li>
            <li>
              <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-bronze">
                <InstagramIcon size={18} /> Instagram {site.instagramHandle}
              </a>
            </li>
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-bronze">{site.email}</a>
              </li>
            )}
            {site.serviceHours && <li className="text-[14px] text-cinza">{site.serviceHours}</li>}
          </ul>
        </div>
      </div>
      <div className="page-x flex flex-col gap-4 border-t border-line py-6 pb-24 text-[13px] text-cinza lg:flex-row lg:items-center lg:justify-between lg:pb-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <PaymentBadges />
          <span>Compra segura pelo Mercado Pago</span>
        </div>
        <p>
          © {site.name}
          {legal && ` · ${legal}`}
        </p>
      </div>
    </footer>
  );
}
