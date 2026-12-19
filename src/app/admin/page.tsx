"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageTitle, primaryBtn, secondaryBtn } from "@/components/admin/ui";
import { useAdmin } from "@/components/admin/AdminShell";
import { productFromRow, productToRow, type ProductRow } from "@/lib/rows";
import { sampleProducts } from "@/lib/sample-products";
import { totalStock } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Row = { product: Product; active: boolean };

export default function AdminHome() {
  const { supabase, publish, notify } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [collections, setCollections] = useState(0);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [{ data }, { count }] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("collections").select("id", { count: "exact", head: true }),
    ]);
    setRows(((data ?? []) as ProductRow[]).map((r) => ({ product: productFromRow(r), active: r.active !== false })));
    setCollections(count ?? 0);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os dados ao abrir
    load();
  }, [load]);

  // Copia as camisetas de exemplo para o banco, para começar editando algo pronto.
  async function importSamples() {
    setBusy(true);
    const { error } = await supabase.from("products").insert(sampleProducts.map((p) => productToRow(p, true)));
    if (error) notify(`Não deu para importar: ${error.message}`, "error");
    else {
      await publish().catch(() => {});
      notify("Camisetas de exemplo importadas");
      await load();
    }
    setBusy(false);
  }

  if (!rows) return <p className="text-cinza">Carregando…</p>;

  const active = rows.filter((r) => r.active);
  const low = active.filter((r) => r.product.sizes.some((s) => (r.product.stock[s] ?? 0) <= 2));
  const units = active.reduce((n, r) => n + totalStock(r.product), 0);

  return (
    <>
      <PageTitle title="Resumo" text="O que está no ar agora. Tudo o que você salva aqui aparece na loja em segundos, sem mexer no código." />

      {rows.length === 0 && (
        <div className="mb-8 rounded-[3px] border border-bronze/50 bg-bronze/10 p-6">
          <h2 className="text-xl font-bold">Sua loja ainda não tem produtos no banco</h2>
          <p className="mt-2 max-w-2xl text-cinza">
            Enquanto isso, o site mostra as camisetas de exemplo. Você pode importá-las para cá e editar por cima (nome, preço, fotos), ou começar do
            zero.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={importSamples} disabled={busy} className={primaryBtn}>
              {busy ? "Importando…" : "Importar as 3 de exemplo"}
            </button>
            <Link href="/admin/produtos/novo" className={secondaryBtn}>Cadastrar a primeira</Link>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Camisetas à venda" value={active.length} href="/admin/produtos" />
        <Stat label="Escondidas" value={rows.length - active.length} href="/admin/produtos" />
        <Stat label="Peças em estoque" value={units} href="/admin/produtos" />
        <Stat label="Coleções" value={collections} href="/admin/colecoes" />
      </div>

      {low.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold">Estoque baixo (2 ou menos em algum tamanho)</h2>
          <ul className="mt-3 divide-y divide-line rounded-[3px] border border-line">
            {low.map(({ product: p }) => (
              <li key={p.id}>
                <Link href={`/admin/produtos/${p.id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-card">
                  <span className="font-bold">{p.name}</span>
                  <span className="text-[14px] text-cinza">
                    {p.sizes.map((s) => `${s}: ${p.stock[s] ?? 0}`).join(" · ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <Shortcut href="/admin/capa" title="Trocar a capa" text="Foto, frase e a camiseta em destaque na página inicial." />
        <Shortcut href="/admin/colecoes" title="Montar coleções" text="Agrupe camisetas (Lançamento, Verão…) e escolha a da vitrine." />
        <Shortcut href="/admin/filtros" title="Ajustar filtros" text="Quais filtros e cores aparecem em Camisetas." />
      </section>
    </>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="rounded-[3px] border border-line bg-card p-5 hover:border-bronze/60">
      <span className="block font-display text-[44px] leading-none font-semibold">{value}</span>
      <span className="mt-2 block text-cinza">{label}</span>
    </Link>
  );
}

function Shortcut({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <Link href={href} className="rounded-[3px] border border-line p-5 hover:border-bronze/60">
      <span className="block font-bold text-bronze">{title} →</span>
      <span className="mt-1.5 block text-[14px] text-cinza">{text}</span>
    </Link>
  );
}
