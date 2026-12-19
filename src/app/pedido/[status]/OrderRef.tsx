"use client";

import { useEffect, useState } from "react";

// O Mercado Pago volta com o número do pedido no endereço
// (?external_reference=...). Mostramos os 8 primeiros caracteres para a
// pessoa citar no atendimento.
export function OrderRef() {
  const [ref, setRef] = useState<string | null>(null);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("external_reference");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê o endereço uma vez
    if (value && /^[\w-]{8,}$/.test(value)) setRef(value.slice(0, 8).toUpperCase());
  }, []);
  if (!ref) return null;
  return <p className="mt-4 text-[15px] text-bronze">Pedido nº {ref}</p>;
}
