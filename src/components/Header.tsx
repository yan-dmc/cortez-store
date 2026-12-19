import Link from "next/link";
import { CartLink } from "./CartLink";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <nav className="flex gap-6 text-sm text-cream/80">
          <Link href="/camisetas" className="hover:text-cream">
            Camisetas
          </Link>
        </nav>
        <Link href="/" className="text-center leading-none">
          <span className="font-display text-2xl tracking-wide text-cream">Cortez</span>
          <span className="block text-[9px] tracking-[0.5em] text-cream/70">STORE</span>
        </Link>
        <CartLink />
      </div>
    </header>
  );
}
