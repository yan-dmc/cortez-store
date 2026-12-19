"use client";

// Barra inferior do app no celular. Cinco itens do mesmo tamanho: a sacola
// pesa tanto quanto o resto e a Roda virou "Explorar", em ícone discreto.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useCart } from "./CartProvider";
import { BagIcon, ExploreIcon, HomeIcon, ShirtIcon, UserIcon } from "./Icons";

const items = [
  { href: "/", label: "Início", Icon: HomeIcon },
  { href: "/camisetas", label: "Camisetas", Icon: ShirtIcon },
  { href: "/explorar", label: "Explorar", Icon: ExploreIcon },
  { href: "/carrinho", label: "Sacola", Icon: BagIcon },
  { href: "/conta", label: "Conta", Icon: UserIcon },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Navegação do app"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-tinta/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      {/* O endereço atual só é conhecido na hora da visita (ex.: uma camiseta
          cadastrada depois do build). O Suspense deixa a página ser montada
          antes e só o destaque da aba entra depois. */}
      <Suspense fallback={<Items pathname={null} />}>
        <CurrentItems />
      </Suspense>
    </nav>
  );
}

function CurrentItems() {
  return <Items pathname={usePathname()} />;
}

function Items({ pathname }: { pathname: string | null }) {
  const { count } = useCart();
  const isActive = (href: string) => pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
      <ul className="flex h-16">
        {items.map(({ href, label, Icon }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-full flex-col items-center justify-center gap-1 text-[11.5px] font-medium ${active ? "text-bronze" : "text-osso/75"}`}
              >
                {active && <span className="absolute top-0 h-[2px] w-8 bg-bronze" aria-hidden />}
                <span className="relative">
                  <Icon size={22} />
                  {href === "/carrinho" && count > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 grid min-w-[18px] place-items-center rounded-full bg-bronze px-1 text-[11px] leading-[18px] font-bold text-tinta">
                      {count}
                    </span>
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
  );
}
