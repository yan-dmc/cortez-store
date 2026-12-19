"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { BagIcon } from "./Header";

export function CartButton() {
  const { count } = useCart();
  return (
    <Link
      href="/carrinho"
      className="hidden h-12 items-center gap-2.5 rounded-full border border-bronze px-[22px] font-medium text-bronze hover:bg-bronze hover:text-tinta lg:flex"
    >
      <BagIcon />
      Sacola{count > 0 ? ` (${count})` : ""}
    </Link>
  );
}
