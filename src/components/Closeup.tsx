// Uma parte da camiseta vista de perto (gola, barra, estampa), recortada do
// render. Quando houver fotos de detalhe reais, elas aparecem no lugar
// (veja ProductImage.tsx).

import type { ShirtFit } from "@/lib/shirt-geometry";
import { ShirtRender } from "./ShirtRender";

type Props = {
  color: string;
  fit: ShirtFit;
  view?: "front" | "back";
  focus: readonly [number, number]; // ponto que fica no centro, em % da imagem
  zoom: number;
  sizes: string; // largura do quadro na tela (o zoom é somado aqui dentro)
  label?: string;
  className?: string;
  preload?: boolean;
};

export function Closeup({ color, fit, view = "front", focus: [x, y], zoom, sizes, label, className = "", preload }: Props) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`studio relative aspect-[4/5] overflow-hidden ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{ transformOrigin: `${x}% ${y}%`, transform: `translate(${50 - x}%, ${50 - y}%) scale(${zoom})` }}
      >
        <ShirtRender color={color} fit={fit} view={view} sizes={zoomSizes(sizes, zoom)} preload={preload} />
      </div>
    </div>
  );
}

// De perto, a imagem aparece "zoom" vezes maior: pede uma versão maior.
// Só o valor no fim de cada trecho muda, nunca a condição "(min-width: ...)".
function zoomSizes(sizes: string, zoom: number) {
  return sizes
    .split(",")
    .map((part) => {
      const m = part.trim().match(/^(.*?)(\d+(?:\.\d+)?)(vw|px)$/);
      return m ? `${m[1]}${Math.round(Number(m[2]) * zoom)}${m[3]}` : part.trim();
    })
    .join(", ");
}
