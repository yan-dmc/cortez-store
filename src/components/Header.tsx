import Image from "next/image";
import Link from "next/link";
import { CartButton } from "./CartButton";
import { MobileMenu } from "./MobileMenu";

export const navLinks = [
  { href: "/camisetas", label: "Camisetas" },
  { href: "/provador", label: "A Roda de cores" },
  { href: "/medidas", label: "Guia de medidas" },
  { href: "/#loja", label: "Loja física" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-tinta/95 backdrop-blur">
      <div className="page-x flex h-[72px] items-center justify-between gap-6 lg:h-[82px]">
        <Link href="/" aria-label="Cortez Store, início" className="shrink-0">
          <Image src="/brand/logo-branco.png" alt="Cortez Store" width={410} height={284} priority className="h-11 w-auto lg:h-[54px]" />
        </Link>
        <nav className="hidden gap-6 text-base font-medium whitespace-nowrap lg:flex xl:gap-10">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-bronze">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/camisetas?busca=1"
            aria-label="Buscar"
            className="grid size-12 place-items-center rounded-full border border-line hover:border-bronze hover:text-bronze"
          >
            <SearchIcon />
          </Link>
          <CartButton />
          <MobileMenu links={navLinks} />
        </div>
      </div>
    </header>
  );
}

export function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

export function BagIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 8h14l-1 12H6z" />
      <path d="M9 8V6a3 3 0 016 0v2" />
    </svg>
  );
}
