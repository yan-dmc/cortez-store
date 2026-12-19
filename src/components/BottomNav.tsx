"use client";

// Barra inferior do app no celular. O botão central, elevado, é a Roda.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { BagIcon } from "./Header";

export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const item = (href: string) =>
    `flex flex-1 flex-col items-center gap-1 pt-2 text-[12px] ${active(href) ? "text-bronze" : "text-osso/80"}`;

  return (
    <nav
      aria-label="Navegação do app"
      className="fixed inset-x-0 bottom-0 z-40 flex h-[72px] items-start border-t border-line bg-tinta/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <Link href="/" className={item("/")}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
          <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
        </svg>
        Início
      </Link>
      <Link href="/camisetas" className={item("/camisetas")}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
          <path d="M8 3L3 6l2 4 2-1v12h10V9l2 1 2-4-5-3c-1 2-2.5 3-4 3S9 5 8 3z" />
        </svg>
        Camisetas
      </Link>
      <Link href="/provador" className={`${item("/provador")} -mt-6`}>
        <span className="grid size-16 place-items-center rounded-full bg-tinta shadow-[0_0_0_2px_#C9A24B,0_8px_20px_rgba(0,0,0,.6)]">
          <span className="block size-12 rounded-full bg-[conic-gradient(#e5322d,#f08a1c,#f2d21d,#7ec23a,#1fae6b,#1ab5c9,#2368e2,#6a3ad6,#c42fa8,#e5322d)] p-3">
            <span className="block size-full rounded-full bg-tinta" />
          </span>
        </span>
        Roda
      </Link>
      <Link href="/carrinho" className={item("/carrinho")}>
        <span className="relative">
          <BagIcon size={22} />
          {count > 0 && (
            <span className="absolute -top-1.5 -right-2.5 grid size-[18px] place-items-center rounded-full bg-bronze text-[11px] font-bold text-tinta">
              {count}
            </span>
          )}
        </span>
        Sacola
      </Link>
      <Link href="/#loja" className={item("/#loja")}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        Loja
      </Link>
    </nav>
  );
}
