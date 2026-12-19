"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { BagIcon } from "./Icons";

export function CartButton() {
  const { count } = useCart();
  return (
    <Link
      href="/carrinho"
      className="hidden h-11 items-center gap-2.5 rounded-full border border-bronze px-5 font-medium text-bronze hover:bg-bronze hover:text-tinta lg:flex"
    >
      <BagIcon size={20} />
      Sacola{count > 0 ? ` (${count})` : ""}
    </Link>
  );
}
