"use client";

// A Roda de cores com duas rodas:
// - dentro, a COR (matiz). Na versão "disco", o centro é cinza (menos saturado).
// - o anel de fora, o CLARO/ESCURO: preto no alto, branco embaixo e a cor pura nas laterais.
// Funciona com mouse, toque (arrastar) e teclado (setas).

import { useRef } from "react";
import { hexToHsl, hslToHex } from "@/lib/color";

export type WheelValue = {
  h: number; // matiz, 0 a 360
  s: number; // saturação, 0 a 1
  la: number; // ângulo no anel de fora, 0 a 360 (0 = alto = preto, 180 = embaixo = branco)
};

export function lightnessFromAngle(la: number) {
  const a = ((la % 360) + 360) % 360;
  return a <= 180 ? a / 180 : (360 - a) / 180;
}

export function wheelToHex(v: WheelValue) {
  return hslToHex(v.h, v.s, lightnessFromAngle(v.la));
}

export function hexToWheel(hex: string): WheelValue {
  const [h, s, l] = hexToHsl(hex);
  return { h, s: Math.max(s, 0), la: l * 180 };
}

const HUE_GRADIENT =
  "conic-gradient(from 0deg, hsl(0 90% 50%), hsl(30 90% 50%), hsl(60 90% 50%), hsl(90 90% 45%), hsl(120 80% 40%), hsl(165 80% 40%), hsl(195 85% 45%), hsl(220 85% 50%), hsl(260 75% 52%), hsl(300 75% 48%), hsl(330 85% 50%), hsl(360 90% 50%))";

type Props = {
  value: WheelValue;
  onChange: (v: WheelValue) => void;
  variant?: "disc" | "ring";
  className?: string;
  children?: React.ReactNode; // conteúdo no centro (versão "ring")
  label?: string;
};

export function ColorWheel({ value, onChange, variant = "disc", className, children, label = "Roda de cores" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef<"hue" | "light" | null>(null);

  // Medidas relativas ao raio (1 = borda de fora).
  const OUTER_T = 0.075; // espessura do anel claro/escuro
  const GAP = 0.04;
  const HUE_OUT = 1 - OUTER_T - GAP;
  const HUE_IN = variant === "ring" ? HUE_OUT - 0.17 : 0;

  const pure = hslToHex(value.h, Math.max(value.s, 0.15), 0.5);
  const color = wheelToHex(value);

  function polar(e: React.PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    const dist = Math.hypot(x, y) / (r.width / 2);
    const angle = (Math.atan2(x, -y) * 180) / Math.PI; // 0 no alto, sentido horário
    return { dist, angle: (angle + 360) % 360 };
  }

  function apply(target: "hue" | "light", p: { dist: number; angle: number }) {
    if (target === "light") onChange({ ...value, la: p.angle });
    else {
      const s = variant === "ring" ? value.s || 0.85 : Math.min(1, p.dist / HUE_OUT);
      onChange({ ...value, h: p.angle, s });
    }
  }

  function onPointerDown(e: React.PointerEvent) {
    const p = polar(e);
    if (p.dist > 1.02) return;
    const target = p.dist > HUE_OUT + GAP / 2 ? "light" : p.dist >= HUE_IN - 0.02 ? "hue" : null;
    if (!target) return;
    dragging.current = target;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    apply(target, p);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (dragging.current) apply(dragging.current, polar(e));
  }

  function onKey(target: "hue" | "light") {
    return (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 15 : 5;
      const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : 0;
      if (!d) return;
      e.preventDefault();
      if (target === "hue") onChange({ ...value, h: (value.h + d + 360) % 360, s: value.s || 0.85 });
      else onChange({ ...value, la: (value.la + d + 360) % 360 });
    };
  }

  // Posição dos pontos de seleção (em % do tamanho).
  const pos = (angle: number, r: number) => {
    const a = (angle * Math.PI) / 180;
    return { left: `${50 + Math.sin(a) * r * 50}%`, top: `${50 - Math.cos(a) * r * 50}%` };
  };
  const hueR = variant === "ring" ? (HUE_OUT + HUE_IN) / 2 : Math.max(0, value.s) * HUE_OUT * 0.97;
  const lightR = 1 - OUTER_T / 2;

  return (
    <div
      ref={ref}
      className={`relative aspect-square touch-none select-none ${className ?? ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => (dragging.current = null)}
      onPointerCancel={() => (dragging.current = null)}
      role="group"
      aria-label={label}
    >
      {/* Anel de fora: claro e escuro */}
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: `conic-gradient(from 0deg, #000, ${pure} 90deg, #fff 180deg, ${pure} 270deg, #000)` }}
      />
      <div className="absolute rounded-full bg-tinta" style={{ inset: `${OUTER_T * 50}%` }} />
      {/* Roda de dentro: a cor */}
      <div
        className="absolute rounded-full"
        style={{
          inset: `${(1 - HUE_OUT) * 50}%`,
          background:
            variant === "disc"
              ? `radial-gradient(closest-side, #8a8a8a, rgba(138,138,138,0) 100%), ${HUE_GRADIENT}`
              : HUE_GRADIENT,
        }}
      />
      {variant === "ring" && (
        <div className="absolute overflow-hidden rounded-full bg-tinta" style={{ inset: `${(1 - HUE_IN) * 50}%` }}>
          {children}
        </div>
      )}

      {/* Pontos de seleção */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Cor"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(value.h)}
        onKeyDown={onKey("hue")}
        className="absolute size-[7%] min-h-6 min-w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-osso shadow-[0_0_0_2px_#0B0A09,0_4px_12px_rgba(0,0,0,.5)] focus-visible:outline-2 focus-visible:outline-bronze"
        style={{ ...pos(value.h, hueR), background: hslToHex(value.h, variant === "ring" ? Math.max(value.s, 0.6) : value.s, 0.5) }}
      />
      <div
        role="slider"
        tabIndex={0}
        aria-label="Claro ou escuro"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(lightnessFromAngle(value.la) * 100)}
        onKeyDown={onKey("light")}
        className="absolute size-[5%] min-h-5 min-w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-osso shadow-[0_0_0_2px_#0B0A09] focus-visible:outline-2 focus-visible:outline-bronze"
        style={{ ...pos(value.la, lightR), background: color }}
      />
    </div>
  );
}
