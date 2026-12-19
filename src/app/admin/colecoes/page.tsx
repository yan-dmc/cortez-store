"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminShell";
import { PageTitle, primaryBtn } from "@/components/admin/ui";

type Row = { id: string; name: string; slug: string; active: boolean; position: number; collection_products: { product_id: string }[] };

export default function AdminCollections() {
  const { supabase, publish, notify } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("collections").select("id, name, slug, active, position, collection_products(product_id)").order("position");
    if (error) notify(error.message, "error");
    setRows((data ?? []) as Row[]);
  }, [supabase, notify]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os dados ao abrir
    load();
  }, [load]);

  // Muda a ordem em que as coleções aparecem na loja.
  async function move(i: number, dir: -1 | 1) {
    const next = [...rows!];
    const [r] = next.splice(i, 1);
    next.splice(i + dir, 0, r);
    setRows(next);
    const results = await Promise.all(next.map((c, position) => supabase.from("collections").update({ position }).eq("id", c.id)));
    const failed = results.find((r) => r.error);
    if (failed) return notify(failed.error!.message, "error");
    await publish().catch((e) => notify(e.message, "error"));
  }

  return (
    <>
      <PageTitle
        title="Coleções"
        text="Agrupe camisetas por tema ou lançamento. Cada coleção ganha uma página própria (bom para o link da bio) e um atalho na vitrine."
      >
        <Link href="/admin/colecoes/nova" className={primaryBtn}>+ Nova coleção</Link>
      </PageTitle>

      {!rows ? (
        <p className="text-cinza">Carregando…</p>
      ) : rows.length === 0 ? (
        <p className="text-cinza">Nenhuma coleção ainda. Que tal “Lançamento” com as camisetas novas?</p>
      ) : (
        <ul className="divide-y divide-line rounded-[3px] border border-line">
          {rows.map((c, i) => (
            <li key={c.id} className={`flex items-center gap-3 px-4 py-3 ${c.active ? "" : "opacity-60"}`}>
              <Link href={`/admin/colecoes/${c.id}`} className="min-w-0 flex-1">
                <span className="block truncate text-lg font-bold">{c.name}</span>
                <span className="block text-[14px] text-cinza">
                  {c.collection_products.length} {c.collection_products.length === 1 ? "camiseta" : "camisetas"} · /colecoes/{c.slug}
                  {!c.active && " · escondida"}
                </span>
              </Link>
              <button disabled={i === 0} onClick={() => move(i, -1)} className="size-10 rounded-full border border-borda disabled:opacity-30" aria-label={`Subir ${c.name}`}>↑</button>
              <button disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="size-10 rounded-full border border-borda disabled:opacity-30" aria-label={`Descer ${c.name}`}>↓</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
