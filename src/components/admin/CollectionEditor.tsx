"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { slugify } from "@/lib/rows";
import type { ColorVariant } from "@/lib/types";
import { useAdmin } from "./AdminShell";
import { Field, PageTitle, PhotoInput, SaveBar, Section, Toggle, dangerBtn, inputCls, secondaryBtn, textareaCls, useUnsavedWarning } from "./ui";

type Draft = { name: string; slug: string; description: string; coverUrl: string; active: boolean; productIds: string[] };
type Option = { id: string; name: string; active: boolean; colors: ColorVariant[] };

const empty: Draft = { name: "", slug: "", description: "", coverUrl: "", active: true, productIds: [] };

export function CollectionEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "nova";
  const router = useRouter();
  const { supabase, publish, notify } = useAdmin();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState("");
  const [products, setProducts] = useState<Option[]>([]);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: prods } = await supabase.from("products").select("id, name, active, colors").order("name");
      let d = empty;
      if (!isNew) {
        const { data, error } = await supabase
          .from("collections")
          .select("*, collection_products(product_id, position)")
          .eq("id", id)
          .maybeSingle();
        if (error || !data) {
          notify("Coleção não encontrada", "error");
          router.replace("/admin/colecoes");
          return;
        }
        const items = [...(data.collection_products as { product_id: string; position: number }[])].sort((a, b) => a.position - b.position);
        d = {
          name: data.name,
          slug: data.slug,
          description: data.description,
          coverUrl: data.cover_url,
          active: data.active,
          productIds: items.map((i) => i.product_id),
        };
      }
      if (!alive) return;
      setProducts((prods ?? []) as Option[]);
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
  const set = (patch: Partial<Draft>) => setDraft((d) => d && { ...d, ...patch });
  const byId = new Map(products.map((p) => [p.id, p]));
  const chosen = draft.productIds.filter((pid) => byId.has(pid));
  const others = products.filter((p) => !draft.productIds.includes(p.id));

  function move(i: number, dir: -1 | 1) {
    const next = [...chosen];
    const [x] = next.splice(i, 1);
    next.splice(i + dir, 0, x);
    set({ productIds: next });
  }

  async function save() {
    if (!draft) return;
    const slug = slugify(draft.slug || draft.name);
    if (!draft.name.trim() || !slug) return notify("Dê um nome para a coleção", "error");
    setBusy(true);
    const row = { name: draft.name.trim(), slug, description: draft.description.trim(), cover_url: draft.coverUrl, active: draft.active };
    const res = isNew
      ? await supabase.from("collections").insert({ ...row, position: 999 }).select("id").single()
      : await supabase.from("collections").update(row).eq("id", id).select("id").single();
    if (res.error) {
      setBusy(false);
      return notify(res.error.code === "23505" ? `Já existe uma coleção com o endereço “${slug}”.` : res.error.message, "error");
    }
    const collectionId = res.data.id as string;

    // Grava as camisetas na ordem da lista.
    await supabase.from("collection_products").delete().eq("collection_id", collectionId);
    if (chosen.length) {
      const { error } = await supabase
        .from("collection_products")
        .insert(chosen.map((product_id, position) => ({ collection_id: collectionId, product_id, position })));
      if (error) notify(error.message, "error");
    }

    try {
      await publish();
      notify(isNew ? "Coleção criada e publicada" : "Coleção publicada");
    } catch (e) {
      notify((e as Error).message, "error");
    }
    const next = { ...draft, slug, productIds: chosen };
    setDraft(next);
    setSaved(JSON.stringify(next));
    setBusy(false);
    if (isNew) router.replace(`/admin/colecoes/${collectionId}`);
  }

  async function remove() {
    if (!window.confirm(`Apagar a coleção ${draft!.name}? As camisetas continuam à venda.`)) return;
    const { error } = await supabase.from("collections").delete().eq("id", id);
    if (error) return notify(error.message, "error");
    await publish().catch(() => {});
    setSaved(JSON.stringify(draft));
    notify("Coleção apagada");
    router.replace("/admin/colecoes");
  }

  const Swatches = ({ colors }: { colors: ColorVariant[] }) => (
    <span className="flex shrink-0 -space-x-1">
      {colors.slice(0, 4).map((c) => (
        <span key={c.name} className="size-4 rounded-full border border-black/40" style={{ background: c.hex }} />
      ))}
    </span>
  );

  return (
    <>
      <Link href="/admin/colecoes" className="text-[14px] text-cinza hover:text-bronze">← Coleções</Link>
      <PageTitle title={isNew ? "Nova coleção" : draft.name || "Coleção"}>
        {!isNew && draft.active && (
          <a href={`/colecoes/${draft.slug}`} target="_blank" rel="noopener" className={secondaryBtn}>Ver na loja ↗</a>
        )}
      </PageTitle>

      <div className="grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6">
        <Section title="Sobre a coleção">
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_200px]">
            <div className="space-y-5">
              <Field label="Nome">
                <input
                  value={draft.name}
                  onChange={(e) => set({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })}
                  placeholder="Ex.: Lançamento"
                  className={inputCls}
                />
              </Field>
              <Field label="Endereço da página" hint={`cortezstore.com.br/colecoes/${slugify(draft.slug || draft.name) || "…"}`}>
                <input
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set({ slug: e.target.value });
                  }}
                  className={inputCls}
                />
              </Field>
              <Field label="Texto curto">
                <textarea rows={3} value={draft.description} onChange={(e) => set({ description: e.target.value })} className={textareaCls} />
              </Field>
              <Toggle checked={draft.active} onChange={(active) => set({ active })} label="Mostrar na loja" />
            </div>
            <PhotoInput label="Foto de capa (opcional)" folder="colecoes" value={draft.coverUrl} onChange={(coverUrl) => set({ coverUrl })} />
          </div>
        </Section>

        <Section title={`Camisetas na coleção (${chosen.length})`} text="A ordem aqui é a ordem na página da coleção.">
          {chosen.length === 0 && <p className="text-[14px] text-cinza">Adicione camisetas da lista abaixo.</p>}
          <ul className="space-y-2">
            {chosen.map((pid, i) => {
              const p = byId.get(pid)!;
              return (
                <li key={pid} className="flex items-center gap-3 rounded-[3px] border border-line px-3 py-2">
                  <Swatches colors={p.colors} />
                  <span className="flex-1 font-bold">
                    {p.name} {!p.active && <span className="text-[13px] font-normal text-cinza">(escondida)</span>}
                  </span>
                  <button disabled={i === 0} onClick={() => move(i, -1)} className="size-9 rounded-full border border-borda disabled:opacity-30" aria-label="Subir">↑</button>
                  <button disabled={i === chosen.length - 1} onClick={() => move(i, 1)} className="size-9 rounded-full border border-borda disabled:opacity-30" aria-label="Descer">↓</button>
                  <button onClick={() => set({ productIds: chosen.filter((x) => x !== pid) })} className="h-9 rounded-full px-3 text-[14px] text-cinza hover:text-osso">Tirar</button>
                </li>
              );
            })}
          </ul>
          {others.length > 0 && (
            <div>
              <p className="mb-2 text-[14px] font-bold">Adicionar</p>
              <div className="flex flex-wrap gap-2">
                {others.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => set({ productIds: [...chosen, p.id] })}
                    className="flex h-10 items-center gap-2 rounded-full border border-borda px-3.5 text-[14px] hover:border-bronze"
                  >
                    <Swatches colors={p.colors} /> + {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Section>

        {!isNew && (
          <div>
            <button type="button" onClick={remove} className={dangerBtn}>Apagar coleção</button>
          </div>
        )}
      </div>

      <SaveBar busy={busy} dirty={dirty || isNew} onSave={save} />
    </>
  );
}
