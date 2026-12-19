// Imagem de uma camiseta numa cor. Usa a FOTO real quando existe
// (product.colors[].photos) e, enquanto não existe, o render de estúdio.
// Assim, quando as fotos chegarem, basta cadastrá-las: o site inteiro troca.

import Image from "next/image";
import type { ColorVariant, Product } from "@/lib/types";
import { Closeup } from "./Closeup";
import { ShirtRender } from "./ShirtRender";

// "hem" só existe no render: é a costura da manga vista de perto.
export type ImageView = "front" | "back" | "model" | "detail" | "hem";

export const viewLabels: Record<ImageView, string> = {
  front: "Frente",
  back: "Costas",
  model: "Vestida",
  detail: "Gola e estampa",
  hem: "Costura dupla",
};

// Onde o render é aproximado quando falta a foto de detalhe
// (ponto central em % da imagem e quanto aumenta), por modelagem.
const closeups = {
  detail: { oversized: { focus: [54, 35], zoom: 1.8 }, regular: { focus: [55, 35], zoom: 1.9 } },
  hem: { oversized: { focus: [16, 36], zoom: 2.2 }, regular: { focus: [20, 34], zoom: 2.3 } },
} as const;

// As 4 imagens da galeria de cada cor.
// Com foto da peça vestida: frente, vestida, costas e detalhe.
// Só com o render: frente, costas, gola e estampa, costura.
export function viewsFor(color: ColorVariant): ImageView[] {
  if (color.photos?.model) return ["front", "model", "back", "detail"];
  return ["front", "back", "detail", "hem"];
}

type Props = {
  product: Pick<Product, "name" | "fit">;
  color: ColorVariant;
  view?: ImageView;
  sizes: string;
  className?: string;
  preload?: boolean;
  decorative?: boolean; // true quando o texto ao lado já descreve a peça
};

export function ProductImage({ product, color, view = "front", sizes, className = "", preload, decorative }: Props) {
  const label = decorative ? undefined : `Camiseta ${product.name} ${color.name}, ${viewLabels[view].toLowerCase()}`;
  const photo = view === "hem" ? undefined : color.photos?.[view];

  if (photo) {
    return (
      <div className={`relative aspect-[4/5] overflow-hidden bg-pedra ${className}`}>
        <Image src={photo} alt={label ?? ""} fill sizes={sizes} preload={preload} className="object-cover" />
      </div>
    );
  }

  if (view === "detail" || view === "hem") {
    const { focus, zoom } = closeups[view][product.fit];
    return (
      <Closeup
        color={color.hex}
        fit={product.fit}
        focus={focus}
        zoom={zoom}
        sizes={sizes}
        label={label}
        className={className}
        preload={preload}
      />
    );
  }

  // "model" sem foto não entra na galeria (viewsFor); se pedirem, mostra a frente.
  return (
    <ShirtRender
      color={color.hex}
      fit={product.fit}
      view={view === "back" ? "back" : "front"}
      sizes={sizes}
      label={label}
      className={className}
      preload={preload}
    />
  );
}
