"use client";

// Frete e prazo pelo CEP, antes de pagar. O valor vem da tabela por região
// (src/lib/shipping.ts), a mesma que o servidor usa para cobrar no Mercado
// Pago. O nome da cidade vem do ViaCEP, um serviço gratuito de consulta de
// CEP; se ele não responder, o cálculo continua funcionando pelo estado.
//
// O CEP fica salvo no navegador: digitado no produto, já aparece na sacola.

import { useEffect, useEffectEvent, useId, useState } from "react";
import { daysText, formatPrice } from "@/lib/format";
import { cepDigits, formatCep, quoteShipping, ufFromCep } from "@/lib/shipping";
import { policies } from "@/lib/policies";
import { TruckIcon } from "./Icons";

const STORAGE_KEY = "cortez-cep";

type Place = { cep: string; city: string | null; notFound: boolean };

type Props = {
  subtotalCents: number;
  onCepChange?: (cep: string | null) => void; // CEP válido (8 dígitos) ou null
  title?: string;
  inputId?: string; // para a sacola poder levar o foco até o campo
};

export function ShippingEstimator({ subtotalCents, onCepChange, title = "Frete e prazo", inputId }: Props) {
  const autoId = useId();
  const id = inputId ?? autoId;
  const [input, setInput] = useState("");
  const [cep, setCep] = useState<string | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Avisa o pai (a sacola usa o CEP no total e no pagamento).
  const notify = useEffectEvent((value: string | null) => onCepChange?.(value));

  // Usa o CEP que a pessoa já digitou antes (neste ou em outro produto).
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) ?? "";
    if (ufFromCep(saved)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do localStorage
      setInput(formatCep(saved));
      setCep(saved);
      notify(saved);
    }
  }, []);

  // Busca a cidade do CEP (sem travar o cálculo se o serviço falhar).
  useEffect(() => {
    if (!cep) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { localidade?: string; uf?: string; erro?: unknown } | null) => {
        if (!data) return;
        const notFound = Boolean(data.erro);
        setPlace({ cep, city: data.localidade ? `${data.localidade}/${data.uf}` : null, notFound });
        if (notFound) notify(null);
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cep]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const digits = cepDigits(input);
    if (!ufFromCep(digits)) {
      setError("Confira o CEP: são 8 números.");
      return;
    }
    setError(null);
    setCep(digits);
    localStorage.setItem(STORAGE_KEY, digits);
    onCepChange?.(digits);
  }

  function change() {
    setCep(null);
    setPlace(null);
    onCepChange?.(null);
  }

  const quote = cep ? quoteShipping(cep, subtotalCents) : null;
  const here = place?.cep === cep ? place : null;

  if (quote && cep && !here?.notFound) {
    return (
      <div aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-bold">{title}</p>
          <button onClick={change} className="text-[14px] text-bronze underline underline-offset-4">Alterar CEP</button>
        </div>
        <div className="mt-3 flex items-start gap-3 rounded-[2px] border border-line bg-tinta/40 p-4">
          <TruckIcon className="mt-0.5 shrink-0 text-bronze" />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] text-cinza">
              Entrega em {here?.city ?? quote.uf} · CEP {formatCep(cep)}
            </p>
            <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-bold">{quote.free ? "Frete grátis" : formatPrice(quote.priceCents)}</span>
              <span className="text-[15px]">{daysText(quote.minDays, quote.maxDays)}</span>
            </p>
            {!quote.free && policies.freeShippingFromCents > 0 && (
              <p className="mt-1 text-[13.5px] text-cinza">Grátis em compras a partir de {formatPrice(policies.freeShippingFromCents)}.</p>
            )}
          </div>
        </div>
        <p className="mt-2 text-[13px] text-cinza">O prazo começa a contar quando o pagamento é aprovado.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={id} className="font-bold">{title}</label>
      <div className="mt-3 flex gap-2.5">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="Seu CEP"
          value={input}
          onChange={(e) => {
            setInput(formatCep(e.target.value));
            setError(null);
            if (here?.notFound) {
              setCep(null);
              setPlace(null);
            }
          }}
          aria-invalid={Boolean(error || here?.notFound)}
          aria-describedby={`${id}-msg`}
          className={`h-12 min-w-0 flex-1 rounded-[2px] border bg-card px-4 text-[16px] placeholder:text-cinza focus:outline-none ${
            error || here?.notFound ? "border-red-400" : "border-borda focus:border-bronze"
          }`}
        />
        <button className="h-12 shrink-0 rounded-[2px] border border-bronze px-5 font-bold text-bronze hover:bg-bronze hover:text-tinta">
          Calcular
        </button>
      </div>
      <p id={`${id}-msg`} className={`mt-2 text-[13.5px] ${error || here?.notFound ? "text-red-300" : "text-cinza"}`}>
        {error ?? (here?.notFound ? "Não encontramos esse CEP. Confira os números." : (
          <>
            Entregamos em todo o Brasil.{" "}
            <a
              href="https://buscacepinter.correios.com.br/app/endereco/index.php"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-osso"
            >
              Não sei meu CEP
            </a>
          </>
        ))}
      </p>
    </form>
  );
}
