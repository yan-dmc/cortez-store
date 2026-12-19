"use client";

import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";

// Esvazia a sacola quando a compra deu certo.
export function ClearCart() {
  const { clear } = useCart();
  useEffect(() => clear(), [clear]);
  return null;
}
