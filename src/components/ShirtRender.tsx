// A camiseta em "manequim invisível", como numa foto de estúdio, em qualquer cor.
//
// Como funciona (o mesmo truque dos sites que deixam escolher a cor da peça):
// 1. o contorno da camiseta é pintado com a cor (SVG);
// 2. a estampa vai por cima;
// 3. um mapa de SOMBRA (modo "multiply") escurece dobras, costuras e bordas;
// 4. um mapa de LUZ (modo "screen") acende o tecido onde a luz bate.
// Os mapas são imagens em tons de cinza (public/produto/), então trocar a cor
// não carrega nada novo: só muda o preenchimento do SVG.
//
// É a imagem provisória até a loja ter fotos reais (veja ProductImage.tsx).

import Image from "next/image";
import { brightness, isLight } from "@/lib/color";
import { SHIRT_GEOMETRY, type ShirtFit, type ShirtView } from "@/lib/shirt-geometry";

type Props = {
  color: string;
  fit: ShirtFit;
  view?: ShirtView;
  sizes: string; // largura em que aparece, para baixar o tamanho certo
  label?: string;
  className?: string;
  print?: boolean; // false = camiseta lisa
  backdrop?: boolean; // false = sem o fundo de estúdio (o pai fornece o fundo e o isolamento)
  preload?: boolean; // true só para a imagem principal da página
};

export function ShirtRender({ color, fit, view = "front", sizes, label, className = "", print = true, backdrop = true, preload }: Props) {
  const geo = SHIRT_GEOMETRY[`${fit}-${view}`];
  const ink = isLight(color) ? "preto" : "branco";
  const art = view === "front" ? `/brand/capacete-${ink}.png` : `/brand/logo-${ink}.png`;
  const maps = `/produto/camiseta-${fit}-${view === "front" ? "frente" : "costas"}`;
  // Peças escuras precisam de mais luz para o tecido aparecer.
  const glow = 0.3 + 0.55 * (1 - brightness(color));

  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`relative aspect-[4/5] ${backdrop ? "studio isolate" : ""} ${className}`}
    >
      <svg viewBox="0 0 1000 1250" className="absolute inset-0 size-full" aria-hidden>
        {/* Cada parte num <path> próprio: juntas, as sobreposições virariam buracos.
            O traço fino da mesma cor esconde a emenda entre as partes. */}
        {geo.parts.map((d, i) => (
          <path key={i} d={d} fill={color} stroke={color} strokeWidth={1.2} />
        ))}
        {print && <image href={art} {...geo.print} opacity={0.94} preserveAspectRatio="xMidYMid meet" />}
      </svg>
      <Image
        src={`${maps}-sombra.jpg`}
        alt=""
        fill
        sizes={sizes}
        preload={preload}
        loading={preload ? "eager" : undefined}
        className="pointer-events-none mix-blend-multiply select-none"
      />
      <Image
        src={`${maps}-luz.jpg`}
        alt=""
        fill
        sizes={sizes}
        preload={preload}
        loading={preload ? "eager" : undefined}
        className="pointer-events-none mix-blend-screen select-none"
        style={{ opacity: glow }}
      />
    </div>
  );
}
