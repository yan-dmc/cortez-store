"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/carrinho" className="text-sm text-cream/80 hover:text-cream">
      Sacola{count > 0 ? ` (${count})` : ""}
    </Link>
  );
}
