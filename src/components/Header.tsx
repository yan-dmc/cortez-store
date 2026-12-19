import Image from "next/image";
import Link from "next/link";
import { policies } from "@/lib/policies";
import { formatPrice } from "@/lib/format";
import { CartButton } from "./CartButton";
import { SearchIcon } from "./Icons";
import { MobileMenu } from "./MobileMenu";

export const navLinks = [
  { href: "/camisetas", label: "Camisetas" },
  { href: "/explorar", label: "Explorar cores" },
  { href: "/medidas", label: "Guia de medidas" },
  { href: "/sobre", label: "Sobre" },
];

// Links que só aparecem no menu do celular (no computador ficam no rodapé).
const helpLinks = [
  { href: "/ajuda#frete", label: "Frete e prazos" },
  { href: "/ajuda#trocas", label: "Trocas e devoluções" },
  { href: "/ajuda#pagamento", label: "Pagamento" },
  { href: "/ajuda#contato", label: "Fale com a gente" },
];

export function Header() {
  const free = policies.freeShippingFromCents;
  return (
    <>
      {/* Faixa de vantagens: aparece em todas as páginas, antes do cabeçalho. */}
      <div className="border-b border-line bg-pedra">
        <p className="page-x flex h-8 items-center justify-center gap-6 text-[12.5px] tracking-wide text-osso/90 lg:justify-end">
          {free > 0 && <span>Frete grátis acima de {formatPrice(free).replace(",00", "")}</span>}
          <span className="hidden sm:inline">Troca grátis em {policies.exchangeDays} dias</span>
          <span className="hidden md:inline">Pix ou {policies.installments}x sem juros</span>
        </p>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-tinta/95 backdrop-blur">
        <div className="page-x flex h-16 items-center justify-between gap-6 lg:h-[76px]">
          <Link href="/" aria-label="Cortez Store, início" className="shrink-0">
            <Image src="/brand/logo-branco.png" alt="Cortez Store" width={410} height={284} preload className="h-10 w-auto lg:h-[50px]" />
          </Link>
          <nav aria-label="Principal" className="hidden gap-8 text-[15px] font-medium whitespace-nowrap lg:flex xl:gap-10">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-bronze">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 lg:gap-3">
            <Link
              href="/camisetas?busca=1"
              aria-label="Buscar camisetas"
              className="grid size-11 place-items-center rounded-full hover:text-bronze lg:border lg:border-line lg:hover:border-bronze"
            >
              <SearchIcon size={20} />
            </Link>
            <CartButton />
            <MobileMenu links={[...navLinks, ...helpLinks]} />
          </div>
        </div>
      </header>
    </>
  );
}
