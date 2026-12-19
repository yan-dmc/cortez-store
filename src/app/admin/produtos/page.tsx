"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageTitle, primaryBtn } from "@/components/admin/ui";
import { useAdmin } from "@/components/admin/AdminShell";
import { formatPrice } from "@/lib/format";
import { productFromRow, type ProductRow } from "@/lib/rows";
import { totalStock } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Row = { product: Product; active: boolean };

export default function AdminProducts() {
  const { supabase, publish, notify } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) notify(error.message, "error");
    setRows(((data ?? []) as ProductRow[]).map((r) => ({ product: productFromRow(r), active: r.active !== false })));
  }, [supabase, notify]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os dados ao abrir
    load();
  }, [load]);

  // Mostrar/esconder direto da lista, sem abrir o produto.
  async function toggleActive(row: Row) {
    const { error } = await supabase.from("products").update({ active: !row.active }).eq("id", row.product.id);
    if (error) return notify(error.message, "error");
    setRows((cur) => cur!.map((r) => (r.product.id === row.product.id ? { ...r, active: !r.active } : r)));
    await publish().catch((e) => notify(e.message, "error"));
    notify(row.active ? `${row.product.name} saiu da loja` : `${row.product.name} voltou para a loja`);
  }

  return (
    <>
      <PageTitle title="Produtos" text="Clique numa camiseta para editar preço, cores, fotos, tamanhos e estoque.">
        <Link href="/admin/produtos/novo" className={primaryBtn}>+ Nova camiseta</Link>
      </PageTitle>

      {!rows ? (
        <p className="text-cinza">Carregando…</p>
      ) : rows.length === 0 ? (
        <p className="text-cinza">
          Nenhuma camiseta cadastrada ainda. <Link href="/admin" className="text-bronze underline">Importe as de exemplo</Link> ou crie a primeira.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-[3px] border border-line">
          {rows.map((row) => {
            const p = row.product;
            const photo = p.colors.find((c) => c.photos?.front)?.photos?.front;
            const stock = totalStock(p);
            return (
              <li key={p.id} className={`flex items-center gap-4 px-4 py-3 ${row.active ? "" : "opacity-60"}`}>
                <Link href={`/admin/produtos/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-[3px] bg-card">
                    {photo ? (
                      <Image src={photo} alt="" fill sizes="64px" className="object-cover" unoptimized />
                    ) : (
                      <span className="flex -space-x-1.5">
                        {p.colors.slice(0, 3).map((c) => (
                          <span key={c.name} className="size-5 rounded-full border border-black/40" style={{ background: c.hex }} />
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-bold">{p.name}</span>
                    <span className="block text-[14px] text-cinza">
                      {formatPrice(p.priceCents)} · {p.colors.length} {p.colors.length === 1 ? "cor" : "cores"} ·{" "}
                      <span className={stock <= 0 ? "text-[#F08A7E]" : ""}>{stock <= 0 ? "esgotada" : `${stock} em estoque`}</span>
                    </span>
                  </span>
                </Link>
                <button
                  onClick={() => toggleActive(row)}
                  className={`h-9 shrink-0 rounded-full px-3.5 text-[13px] font-bold ${row.active ? "bg-[#2A6B47]/30 text-[#8FD3A8]" : "border border-borda text-cinza"}`}
                  title={row.active ? "Esconder da loja" : "Mostrar na loja"}
                >
                  {row.active ? "Na loja" : "Escondida"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
