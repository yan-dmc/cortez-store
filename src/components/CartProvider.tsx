"use client";

// O carrinho vive no navegador (localStorage), então não precisa de login
// nem de banco para funcionar. Um "Context" do React deixa qualquer
// componente ler e alterar o carrinho sem passar props de mão em mão.

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/lib/types";

type CartContextValue = {
  ready: boolean; // false até ler a sacola salva (evita mostrar "vazia" por um instante)
  items: CartItem[];
  count: number;
  totalCents: number;
  add: (item: CartItem) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "cortez-cart";

// Mesma camiseta em cor ou tamanho diferente é outro item do carrinho.
export function itemKey(item: Pick<CartItem, "productId" | "color" | "size">) {
  return `${item.productId}|${item.color}|${item.size}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do localStorage ao abrir o site
      if (saved) setItems((JSON.parse(saved) as CartItem[]).filter((i) => i.fit));
    } catch {
      // carrinho salvo inválido: começa vazio
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, loaded]);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((n, i) => n + i.quantity, 0);
    const totalCents = items.reduce((n, i) => n + i.quantity * i.priceCents, 0);
    return {
      ready: loaded,
      items,
      count,
      totalCents,
      add: (item) =>
        setItems((prev) => {
          const key = itemKey(item);
          const existing = prev.find((i) => itemKey(i) === key);
          if (existing) {
            return prev.map((i) =>
              itemKey(i) === key ? { ...i, quantity: i.quantity + item.quantity } : i,
            );
          }
          return [...prev, item];
        }),
      setQuantity: (key, quantity) =>
        setItems((prev) =>
          prev
            .map((i) => (itemKey(i) === key ? { ...i, quantity } : i))
            .filter((i) => i.quantity > 0),
        ),
      remove: (key) => setItems((prev) => prev.filter((i) => itemKey(i) !== key)),
      clear: () => setItems([]),
    };
  }, [items, loaded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>");
  return ctx;
}
