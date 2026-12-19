"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, MenuIcon } from "./Icons";

export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);

  // Fecha com Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Se a página for escondida (navegação), o menu volta fechado.
  useLayoutEffect(() => () => setOpen(false), []);

  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="menu-celular"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        className="grid size-11 place-items-center"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>
      {open && (
        <>
          {/* O fundo escuro vai direto no <body>, por baixo do cabeçalho. */}
          {createPortal(<div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/55 lg:hidden" />, document.body)}
          <nav id="menu-celular" aria-label="Menu" className="absolute inset-x-0 top-full border-b border-line bg-tinta px-5 pt-1 pb-4 shadow-[0_20px_40px_rgba(0,0,0,.5)]">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onNavigate={() => setOpen(false)}
                className="block border-b border-line/60 py-3.5 text-[17px] font-medium last:border-0 hover:text-bronze"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
