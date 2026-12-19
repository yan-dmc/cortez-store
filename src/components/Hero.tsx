"use client";

// Capa com três etapas: Frente, Verso e No manequim.
// Troca sozinha a cada 3,5 s até a pessoa clicar numa aba.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Shirt, ShirtOnMannequin } from "./Shirt";

const steps = [
  { id: "front", label: "Frente" },
  { id: "back", label: "Verso" },
  { id: "mannequin", label: "No manequim" },
] as const;

const COLOR = "#141414";

export function Hero() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setActive((i) => (i + 1) % steps.length), 3500);
    return () => clearInterval(t);
  }, [auto]);

  const step = steps[active].id;

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <p className="mb-4 text-xs tracking-[0.4em] text-cream/60">NOVA COLEÇÃO</p>
          <h1 className="font-display text-6xl leading-none text-cream md:text-7xl">
            Cortez Store
          </h1>
          <p className="mt-5 max-w-sm text-cream/70">
            Camisetas masculinas em dois caimentos: oversized e regular.
          </p>
          <Link
            href="/camisetas"
            className="mt-8 inline-block rounded-sm bg-cream px-6 py-3 text-sm font-medium text-ink hover:bg-white"
          >
            Ver camisetas
          </Link>
        </div>

        <div>
          <div className="relative mx-auto aspect-square w-full max-w-md rounded-sm bg-panel">
            {steps.map((s) => (
              <div
                key={s.id}
                className={`absolute inset-0 flex items-center justify-center p-10 transition-all duration-700 ${
                  step === s.id ? "scale-100 opacity-100" : "scale-95 opacity-0"
                }`}
                aria-hidden={step !== s.id}
              >
                {s.id === "mannequin" ? (
                  <ShirtOnMannequin color={COLOR} className="h-full w-full" />
                ) : (
                  <Shirt color={COLOR} view={s.id} className="h-full w-full" />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-center gap-2" role="tablist">
            {steps.map((s, i) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={active === i}
                onClick={() => {
                  setActive(i);
                  setAuto(false);
                }}
                className={`rounded-full px-4 py-1.5 text-sm ${
                  active === i ? "bg-cream text-ink" : "text-cream/60 hover:text-cream"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
