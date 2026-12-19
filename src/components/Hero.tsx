"use client";

// Capa: "Escolha a sua armadura." com a camiseta no centro de um círculo
// de cores. As abas Frente, Verso e No corpo trocam sozinhas até a pessoa
// tocar em uma aba ou numa cor; depois disso, ela assume o controle.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Shirt, ShirtOnMannequin } from "./Shirt";

const colors = [
  ["Vermelho", "#D62828"], ["Laranja", "#F77F00"], ["Amarelo", "#F2C230"], ["Lima", "#8BC34A"], ["Verde", "#2A9D4F"], ["Turquesa", "#14B8A6"],
  ["Céu", "#26A6D1"], ["Azul", "#1D4ED8"], ["Roxo", "#7B2CBF"], ["Magenta", "#D81B8C"], ["Marrom", "#7F5539"], ["Preto", "#16140F"],
] as const;

const steps = [
  { id: "front", label: "Frente" },
  { id: "back", label: "Verso" },
  { id: "body", label: "No corpo" },
] as const;

export function Hero() {
  const [step, setStep] = useState(0);
  const [colorIdx, setColorIdx] = useState(11);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    // Respeita quem pediu menos movimento no sistema.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setStep((s) => (s + 1) % steps.length), 3200);
    return () => clearInterval(t);
  }, [auto]);

  const [name, hex] = colors[colorIdx];

  return (
    <section className="page-x flex flex-col items-center gap-14 py-12 lg:min-h-[780px] lg:flex-row lg:justify-between lg:py-14">
      <div className="w-full max-w-[600px]">
        <h1 className="font-display text-[56px] leading-[.92] font-semibold tracking-[-.015em] sm:text-[80px] lg:text-[104px]">
          Escolha a sua armadura.
        </h1>
        <p className="mt-6 max-w-[460px] text-lg leading-normal text-cinza lg:text-xl">
          Camisetas masculinas Cortez. Veja cada peça de frente, de costas e no corpo antes de levar.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/camisetas" className="inline-flex h-14 items-center rounded-full bg-bronze px-8 text-[17px] font-bold text-tinta hover:brightness-110">
            Ver camisetas
          </Link>
          <Link href="/provador" className="inline-flex h-14 items-center rounded-full border border-[#5A5348] px-7 text-[17px] font-medium hover:border-bronze">
            Girar a Roda de cores
          </Link>
        </div>
      </div>

      <div className="w-full max-w-[600px]">
        <div className="relative mx-auto aspect-square w-full">
          <div className="absolute inset-0 rounded-full border border-bronze/70" />
          <div className="absolute inset-[5.6%] rounded-full border border-line bg-pedra" />
          <div className="absolute inset-[15%] rounded-full border border-dashed border-line" />
          {colors.map(([n, c], i) => {
            const a = ((i * 30 + 120) * Math.PI) / 180;
            return (
              <button
                key={n}
                onClick={() => { setColorIdx(i); setAuto(false); }}
                aria-label={`Ver em ${n}`}
                aria-pressed={i === colorIdx}
                className={`absolute size-[5.4%] min-h-6 min-w-6 -translate-x-1/2 -translate-y-1/2 rounded-full transition hover:scale-125 ${
                  i === colorIdx ? "border-[3px] border-bronze" : "border-2 border-tinta"
                }`}
                style={{ left: `${50 + Math.cos(a) * 50}%`, top: `${50 + Math.sin(a) * 50}%`, background: c }}
              />
            );
          })}
          {steps.map((s, i) => (
            <div
              key={s.id}
              aria-hidden={i !== step}
              className={`absolute inset-[16%] grid place-items-center transition-all duration-700 ${i === step ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}
            >
              {s.id === "body" ? (
                <ShirtOnMannequin color={hex} className="h-full" label={`Camiseta ${name} no corpo`} />
              ) : (
                <Shirt color={hex} view={s.id} className="w-full drop-shadow-[0_24px_24px_rgba(0,0,0,.6)]" label={`Camiseta ${name}, ${s.label.toLowerCase()}`} />
              )}
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center gap-2" role="tablist" aria-label="Ângulo da camiseta">
          {steps.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === step}
              onClick={() => { setStep(i); setAuto(false); }}
              className={`relative h-12 overflow-hidden rounded-full px-5 text-[15px] font-medium ${
                i === step ? "bg-bronze font-bold text-tinta" : "border border-[#5A5348] hover:border-bronze"
              }`}
            >
              {s.label}
              {auto && i === step && <span key={step} className="absolute bottom-0 left-0 h-[3px] animate-[grow_3.2s_linear] bg-tinta/50" />}
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-[15px] text-cinza">{name} · toque numa cor para trocar</p>
      </div>
    </section>
  );
}
