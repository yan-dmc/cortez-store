// Tabela de medidas de uma camiseta, em centímetros.
// Os tamanhos ficam nas colunas para caber no celular sem rolar.

import type { Product } from "@/lib/types";

type Props = {
  product: Pick<Product, "sizes" | "measurements">;
  highlight?: string | null; // tamanho escolhido, destacado
};

export function SizeTable({ product, highlight }: Props) {
  const sizes = product.sizes.filter((s) => product.measurements[s]);
  if (sizes.length === 0) return null;
  const cell = (s: string) => `py-2.5 text-center tabular-nums ${s === highlight ? "bg-bronze/15 font-bold text-osso" : ""}`;

  return (
    <table className="w-full table-fixed text-[15px]">
      <caption className="sr-only">Medidas da peça, em centímetros</caption>
      <thead>
        <tr>
          <th scope="col" className="w-[38%] py-2.5 text-left font-normal text-cinza">Tamanho</th>
          {sizes.map((s) => (
            <th key={s} scope="col" className={`${cell(s)} font-bold`}>{s}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className="border-t border-line">
          <th scope="row" className="py-2.5 text-left font-normal text-cinza">Largura (cm)</th>
          {sizes.map((s) => (
            <td key={s} className={cell(s)}>{product.measurements[s].width}</td>
          ))}
        </tr>
        <tr className="border-t border-line">
          <th scope="row" className="py-2.5 text-left font-normal text-cinza">Comprimento (cm)</th>
          {sizes.map((s) => (
            <td key={s} className={cell(s)}>{product.measurements[s].length}</td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
