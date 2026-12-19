"use client";

// Frete pelo CEP. Por enquanto só confere o formato: o valor da entrega
// é calculado no pagamento. Quando escolhermos a transportadora
// (Correios, Melhor Envio...), o cálculo real entra aqui.

import { useState } from "react";
import { site } from "@/lib/site";

export function CepBox() {
  const [cep, setCep] = useState("");
  const [result, setResult] = useState<"ok" | "invalid" | null>(null);

  function format(v: string) {
    const d = v.replace(/\D/g, "").slice(0, 8);
    return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  }

  function calc(e: React.FormEvent) {
    e.preventDefault();
    setResult(cep.replace(/\D/g, "").length === 8 ? "ok" : "invalid");
  }

  return (
    <form onSubmit={calc}>
      <label htmlFor="cep" className="font-bold">Frete e prazo</label>
      <div className="mt-3 flex gap-2.5">
        <input
          id="cep"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="Seu CEP"
          value={cep}
          onChange={(e) => { setCep(format(e.target.value)); setResult(null); }}
          aria-invalid={result === "invalid"}
          className={`h-14 min-w-0 flex-1 rounded-[2px] border bg-card px-4 text-[17px] placeholder:text-cinza focus:outline-none ${
            result === "invalid" ? "border-red-400" : "border-[#5A5348] focus:border-bronze"
          }`}
        />
        <button className="h-14 rounded-[2px] border border-bronze px-6 font-bold text-bronze hover:bg-bronze hover:text-tinta">Calcular</button>
      </div>
      {result === "invalid" ? (
        <p className="mt-2.5 text-[15px] text-red-300">CEP inválido. Confira os 8 números, ou retire na loja sem frete.</p>
      ) : result === "ok" ? (
        <p className="mt-2.5 text-[15px] text-cinza">
          Entregamos no {cep}. O valor e o prazo aparecem no pagamento.{" "}
          <span className="text-osso">Ou retire na loja{site.storeAddress ? ` (${site.storeAddress})` : ""}, sem frete.</span>
        </p>
      ) : (
        <p className="mt-2.5 text-[15px] text-cinza">Ou retire na loja física, sem frete.</p>
      )}
    </form>
  );
}
