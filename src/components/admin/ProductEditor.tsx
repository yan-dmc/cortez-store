"use client";

// Cadastro e edição de uma camiseta: dados, cores com fotos, tamanhos,
// estoque, medidas, tecido e coleções.

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { productFromRow, productToRow, slugify, type ProductRow } from "@/lib/rows";
import type { ColorVariant, Product, ProductPhotos } from "@/lib/types";
import { useAdmin } from "./AdminShell";
import { Field, PageTitle, PhotoInput, SaveBar, Section, Toggle, dangerBtn, inputCls, secondaryBtn, textareaCls, useUnsavedWarning } from "./ui";

const ALL_SIZES = ["PP", "P", "M", "G", "GG", "XG", "XGG"];

const photoSlots: { key: keyof ProductPhotos; label: string }[] = [
  { key: "front", label: "Frente" },
  { key: "back", label: "Costas" },
  { key: "model", label: "Vestida" },
  { key: "detail", label: "Detalhe" },
];

const emptyProduct: Product = {
  id: "",
  slug: "",
  name: "",
  description: "",
  priceCents: 9990,
  fit: "regular",
  colors: [{ name: "Preto", hex: "#16140F" }],
  sizes: ["P", "M", "G", "GG"],
  stock: { P: 0, M: 0, G: 0, GG: 0 },
  measurements: {},
  popularity: 0,
  createdAt: "",
  composition: "100% algodão",
  fabric: "",
  care: ["Lave do avesso, em água fria", "Não use alvejante", "Seque à sombra, sem secadora"],
  fitNote: "",
};

// "1.299,90" ou "99,9" ou "99.90" -> centavos.
function parsePrice(text: string) {
  const t = text.trim().replace(/[^\d.,]/g, "");
  const n = t.includes(",") ? Number(t.replace(/\./g, "").replace(",", ".")) : Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
}
const priceText = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

type Draft = { product: Product; active: boolean; collections: string[]; price: string; care: string };

export function ProductEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "novo";
  const router = useRouter();
  const { supabase, publish, notify } = useAdmin();

  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState("");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [allCollections, setAllCollections] = useState<{ id: string; name: string }[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: cols } = await supabase.from("collections").select("id, name").order("position");
      let d: Draft;
      if (isNew) {
        d = { product: emptyProduct, active: true, collections: [], price: priceText(emptyProduct.priceCents), care: emptyProduct.care.join("\n") };
      } else {
        const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
        if (error || !data) {
          notify("Camiseta não encontrada", "error");
          router.replace("/admin/produtos");
          return;
        }
        const { data: links } = await supabase.from("collection_products").select("collection_id").eq("product_id", id);
        const product = productFromRow(data as ProductRow);
        d = {
          product,
          active: (data as ProductRow).active !== false,
          collections: (links ?? []).map((l) => l.collection_id as string),
          price: priceText(product.priceCents),
          care: product.care.join("\n"),
        };
      }
      if (!alive) return;
      setAllCollections(cols ?? []);
      setDraft(d);
      setSaved(JSON.stringify(d));
    })();
    return () => {
      alive = false;
    };
  }, [supabase, id, isNew, notify, router]);

  const dirty = useMemo(() => !!draft && JSON.stringify(draft) !== saved, [draft, saved]);
  useUnsavedWarning(dirty);

  if (!draft) return <p className="text-cinza">Carregando…</p>;
  const p = draft.product;

  const set = (patch: Partial<Product>) => setDraft((d) => d && { ...d, product: { ...d.product, ...patch } });
  const setColor = (i: number, patch: Partial<ColorVariant>) => set({ colors: p.colors.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const moveColor = (i: number, dir: -1 | 1) => {
    const next = [...p.colors];
    const [c] = next.splice(i, 1);
    next.splice(i + dir, 0, c);
    set({ colors: next });
  };

  function toggleSize(s: string) {
    const sizes = p.sizes.includes(s) ? p.sizes.filter((x) => x !== s) : ALL_SIZES.filter((x) => x === s || p.sizes.includes(x));
    set({ sizes, stock: { ...p.stock, [s]: p.stock[s] ?? 0 } });
  }

  async function save() {
    if (!draft) return;
    const priceCents = parsePrice(draft.price);
    const slug = slugify(p.slug || p.name);
    if (!p.name.trim()) return notify("Dê um nome para a camiseta", "error");
    if (!(priceCents > 0)) return notify("Preço inválido. Use, por exemplo, 99,90", "error");
    if (!p.colors.length || p.colors.some((c) => !c.name.trim())) return notify("Cada cor precisa de um nome", "error");
    if (!p.sizes.length) return notify("Escolha ao menos um tamanho", "error");

    // Limpa o que não vai para o banco: fotos vazias e tamanhos desmarcados.
    const colors = p.colors.map((c) => {
      const photos = Object.fromEntries(Object.entries(c.photos ?? {}).filter(([, v]) => v)) as ProductPhotos;
      return { name: c.name.trim(), hex: c.hex, ...(Object.keys(photos).length ? { photos } : {}) };
    });
    const pick = <T,>(obj: Record<string, T>) => Object.fromEntries(p.sizes.filter((s) => obj[s] !== undefined).map((s) => [s, obj[s]]));
    const product: Product = {
      ...p,
      name: p.name.trim(),
      slug,
      priceCents,
      colors,
      stock: Object.fromEntries(p.sizes.map((s) => [s, Math.max(0, Math.round(p.stock[s] ?? 0))])),
      measurements: pick(p.measurements),
      care: draft.care.split("\n").map((l) => l.trim()).filter(Boolean),
    };

    setBusy(true);
    const row = productToRow(product, draft.active);
    const res = isNew
      ? await supabase.from("products").insert(row).select("id").single()
      : await supabase.from("products").update(row).eq("id", id).select("id").single();
    if (res.error) {
      setBusy(false);
      return notify(res.error.code === "23505" ? `Já existe uma camiseta com o endereço “${slug}”. Mude o endereço.` : res.error.message, "error");
    }
    const productId = res.data.id as string;

    // Coleções: tira das desmarcadas e põe no fim das novas (sem mexer na ordem das outras).
    const before: string[] = isNew ? [] : (JSON.parse(saved) as Draft).collections;
    const removed = before.filter((c) => !draft.collections.includes(c));
    const added = draft.collections.filter((c) => !before.includes(c));
    if (removed.length) await supabase.from("collection_products").delete().eq("product_id", productId).in("collection_id", removed);
    if (added.length) {
      await supabase.from("collection_products").insert(added.map((collection_id) => ({ collection_id, product_id: productId, position: 1000 })));
    }

    try {
      await publish();
      notify(isNew ? "Camiseta criada e publicada" : "Alterações publicadas");
    } catch (e) {
      notify((e as Error).message, "error");
    }
    const next = { ...draft, product: { ...product, id: productId }, price: priceText(priceCents) };
    setDraft(next);
    setSaved(JSON.stringify(next));
    setBusy(false);
    if (isNew) router.replace(`/admin/produtos/${productId}`);
  }

  async function remove() {
    if (!window.confirm(`Apagar a ${p.name} de vez? Para só tirar da loja, use “Mostrar na loja”.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return notify(error.message, "error");
    await publish().catch(() => {});
    setSaved(JSON.stringify(draft));
    notify(`${p.name} apagada`);
    router.replace("/admin/produtos");
  }

  const folder = `produtos/${slugify(p.slug || p.name) || "nova"}`;

  return (
    <>
      <Link href="/admin/produtos" className="text-[14px] text-cinza hover:text-bronze">← Produtos</Link>
      <PageTitle title={isNew ? "Nova camiseta" : p.name || "Camiseta"}>
        {!isNew && draft.active && (
          <a href={`/camisetas/${p.slug}`} target="_blank" rel="noopener" className={secondaryBtn}>Ver na loja ↗</a>
        )}
      </PageTitle>

      <div className="grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6">
        <Section title="Dados principais">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nome">
              <input
                value={p.name}
                onChange={(e) => set({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })}
                placeholder="Ex.: Hoplita"
                className={inputCls}
              />
            </Field>
            <Field label="Endereço da página" hint={`cortezstore.com.br/camisetas/${slugify(p.slug || p.name) || "…"}`}>
              <input
                value={p.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set({ slug: e.target.value });
                }}
                className={inputCls}
              />
            </Field>
            <Field label="Preço (R$)">
              <input inputMode="decimal" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Modelagem">
              <select value={p.fit} onChange={(e) => set({ fit: e.target.value as Product["fit"] })} className={inputCls}>
                <option value="regular">Regular</option>
                <option value="oversized">Oversized</option>
              </select>
            </Field>
          </div>
          <Field label="Descrição">
            <textarea rows={3} value={p.description} onChange={(e) => set({ description: e.target.value })} className={textareaCls} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Popularidade" hint="Número maior aparece antes em “Mais vendidas”.">
              <input type="number" value={p.popularity} onChange={(e) => set({ popularity: Number(e.target.value) || 0 })} className={inputCls} />
            </Field>
            <div className="self-center">
              <Toggle checked={draft.active} onChange={(active) => setDraft({ ...draft, active })} label="Mostrar na loja" hint="Desligado, a camiseta some do site sem ser apagada." />
            </div>
          </div>
        </Section>

        <Section
          title="Cores e fotos"
          text="Cada cor vira um card na vitrine. Fotos na proporção 4:5 (ex.: 1600 × 2000). Sem foto, o site mostra o desenho da camiseta naquela cor."
        >
          {p.colors.map((c, i) => (
            <div key={i} className="rounded-[3px] border border-line p-4">
              <div className="flex flex-wrap items-end gap-3">
                <Field label="Nome da cor">
                  <input value={c.name} onChange={(e) => setColor(i, { name: e.target.value })} className={`${inputCls} w-48`} />
                </Field>
                <Field label="Tom">
                  <span className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#000000"}
                      onChange={(e) => setColor(i, { hex: e.target.value.toUpperCase() })}
                      className="h-11 w-14 cursor-pointer rounded-[3px] border border-borda bg-card p-1"
                    />
                    <input value={c.hex} onChange={(e) => setColor(i, { hex: e.target.value })} className={`${inputCls} w-28 font-mono`} />
                  </span>
                </Field>
                <div className="ml-auto flex gap-1.5">
                  <button type="button" disabled={i === 0} onClick={() => moveColor(i, -1)} className="size-11 rounded-full border border-borda disabled:opacity-30" aria-label="Subir cor">↑</button>
                  <button type="button" disabled={i === p.colors.length - 1} onClick={() => moveColor(i, 1)} className="size-11 rounded-full border border-borda disabled:opacity-30" aria-label="Descer cor">↓</button>
                  <button
                    type="button"
                    disabled={p.colors.length === 1}
                    onClick={() => set({ colors: p.colors.filter((_, j) => j !== i) })}
                    className="h-11 rounded-full border border-borda px-4 text-[14px] hover:border-[#B3261E] disabled:opacity-30"
                  >
                    Remover
                  </button>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photoSlots.map((slot) => (
                  <PhotoInput
                    key={slot.key}
                    label={slot.label}
                    folder={folder}
                    value={c.photos?.[slot.key] ?? ""}
                    onChange={(url) => setColor(i, { photos: { ...c.photos, [slot.key]: url } })}
                  />
                ))}
              </div>
            </div>
          ))}
          <button type="button" onClick={() => set({ colors: [...p.colors, { name: "", hex: "#8D99AE" }] })} className={secondaryBtn}>
            + Adicionar cor
          </button>
        </Section>

        <Section title="Tamanhos, estoque e medidas" text="Estoque 0 = esgotado naquele tamanho. Medidas da peça em centímetros (largura do peito e comprimento).">
          <div className="flex flex-wrap gap-2">
            {ALL_SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleSize(s)}
                aria-pressed={p.sizes.includes(s)}
                className={`h-11 min-w-12 rounded-[3px] px-3 ${p.sizes.includes(s) ? "bg-bronze font-bold text-tinta" : "border border-borda"}`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-[15px]">
              <thead className="text-[13px] text-cinza">
                <tr>
                  <th className="py-2 pr-3 font-medium">Tamanho</th>
                  <th className="py-2 pr-3 font-medium">Estoque</th>
                  <th className="py-2 pr-3 font-medium">Largura (cm)</th>
                  <th className="py-2 font-medium">Comprimento (cm)</th>
                </tr>
              </thead>
              <tbody>
                {p.sizes.map((s) => {
                  const m = p.measurements[s] ?? { width: 0, length: 0 };
                  const setM = (patch: Partial<typeof m>) => set({ measurements: { ...p.measurements, [s]: { ...m, ...patch } } });
                  return (
                    <tr key={s} className="border-t border-line">
                      <td className="py-2 pr-3 font-bold">{s}</td>
                      <td className="py-2 pr-3">
                        <input type="number" min={0} value={p.stock[s] ?? 0} onChange={(e) => set({ stock: { ...p.stock, [s]: Number(e.target.value) || 0 } })} className={`${inputCls} w-24`} aria-label={`Estoque ${s}`} />
                      </td>
                      <td className="py-2 pr-3">
                        <input type="number" min={0} value={m.width || ""} onChange={(e) => setM({ width: Number(e.target.value) || 0 })} className={`${inputCls} w-24`} aria-label={`Largura ${s}`} />
                      </td>
                      <td className="py-2">
                        <input type="number" min={0} value={m.length || ""} onChange={(e) => setM({ length: Number(e.target.value) || 0 })} className={`${inputCls} w-24`} aria-label={`Comprimento ${s}`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Tecido e caimento" text="O cliente não pode tocar a peça: aqui o site conta como ela é.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Composição">
              <input value={p.composition} onChange={(e) => set({ composition: e.target.value })} placeholder="100% algodão" className={inputCls} />
            </Field>
            <Field label="Malha">
              <input value={p.fabric} onChange={(e) => set({ fabric: e.target.value })} placeholder="Malha penteada fio 30.1, 200 g/m²" className={inputCls} />
            </Field>
          </div>
          <Field label="Como veste">
            <textarea rows={2} value={p.fitNote} onChange={(e) => set({ fitNote: e.target.value })} className={textareaCls} />
          </Field>
          <Field label="Cuidados" hint="Um por linha.">
            <textarea rows={4} value={draft.care} onChange={(e) => setDraft({ ...draft, care: e.target.value })} className={textareaCls} />
          </Field>
        </Section>

        <Section title="Coleções" text={allCollections.length ? "Marque as coleções em que esta camiseta aparece." : undefined}>
          {allCollections.length ? (
            <div className="flex flex-wrap gap-2">
              {allCollections.map((c) => {
                const on = draft.collections.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDraft({ ...draft, collections: on ? draft.collections.filter((x) => x !== c.id) : [...draft.collections, c.id] })}
                    className={`h-10 rounded-full px-4 text-[14px] ${on ? "bg-bronze font-bold text-tinta" : "border border-borda"}`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[14px] text-cinza">
              Nenhuma coleção ainda. <Link href="/admin/colecoes" className="text-bronze underline">Criar coleção</Link>
            </p>
          )}
        </Section>

        {!isNew && (
          <div>
            <button type="button" onClick={remove} className={dangerBtn}>Apagar camiseta</button>
          </div>
        )}
      </div>

      <SaveBar busy={busy} dirty={dirty || isNew} onSave={save} />
    </>
  );
}
