// Desenho da camiseta em SVG, colorido pela variação escolhida, com o
// capacete no peito (frente) e o logotipo nas costas (verso).
// É a imagem provisória até termos fotos reais dos produtos.

import { isLight } from "@/lib/color";

const BODY_FRONT =
  "M120 20L40 70L4 160L72 184L96 140V404Q200 416 304 404V140L328 184L396 160L360 70L280 20Q200 76 120 20Z";
const BODY_BACK =
  "M120 20L40 70L4 160L72 184L96 140V404Q200 416 304 404V140L328 184L396 160L360 70L280 20Q200 44 120 20Z";

type View = "front" | "back";

type Props = {
  color: string;
  view?: View;
  className?: string;
  label?: string;
  print?: boolean; // false = camiseta lisa (usada no provador)
};

export function ShirtShape({ color, view = "front", print = true }: Omit<Props, "className" | "label">) {
  const light = isLight(color);
  const ink = light ? "preto" : "branco";
  const dark = color.toUpperCase() === "#16140F" || color.toUpperCase() === "#0E0D0B";
  return (
    <>
      <path
        d={view === "front" ? BODY_FRONT : BODY_BACK}
        fill={color}
        stroke={dark ? "#7A7160" : "rgba(0,0,0,.35)"}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d={view === "front" ? "M120 20Q200 76 280 20" : "M120 20Q200 44 280 20"}
        fill="none"
        stroke={dark ? "#3A362E" : "rgba(0,0,0,.3)"}
        strokeWidth="10"
      />
      <path
        d="M150 210Q162 300 150 396M250 210Q238 300 250 396"
        fill="none"
        stroke={light ? "rgba(0,0,0,.08)" : "rgba(239,233,220,.08)"}
        strokeWidth="7"
      />
      {print &&
        (view === "front" ? (
          <image href={`/brand/capacete-${ink}.png`} x="182" y="112" width="96" height="104" />
        ) : (
          <image href={`/brand/logo-${ink}.png`} x="80" y="100" width="240" height="166" />
        ))}
    </>
  );
}

export function Shirt({ color, view = "front", className, label, print = true }: Props) {
  return (
    <svg viewBox="0 0 400 420" className={className} role="img" aria-label={label ?? "Camiseta"}>
      <ShirtShape color={color} view={view} print={print} />
    </svg>
  );
}

// Manequim vestindo a camiseta ("No corpo").
export function ShirtOnMannequin({ color, className, label }: { color: string; className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 400 560" className={className} role="img" aria-label={label ?? "Camiseta no manequim"}>
      <rect x="190" y="400" width="20" height="140" fill="#6B655A" />
      <ellipse cx="200" cy="545" rx="86" ry="12" fill="#6B655A" />
      <rect x="178" y="20" width="44" height="50" rx="8" fill="#B9B1A0" />
      <path d="M132 72Q200 54 268 72L300 118L276 398Q200 410 124 398L100 118Z" fill="#CFC7B6" />
      <g transform="translate(30 48) scale(.85)">
        <ShirtShape color={color} view="front" />
      </g>
    </svg>
  );
}
