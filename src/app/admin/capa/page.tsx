"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminShell";
import { Field, PageTitle, PhotoInput, SaveBar, Section, inputCls, textareaCls } from "@/components/admin/ui";
import { useSettings } from "@/components/admin/useSettings";

type Option = { id: string; name: string };

export default function AdminHero() {
  const { supabase } = useAdmin();
  const { settings, update, save, busy, dirty } = useSettings();
  const [products, setProducts] = useState<Option[]>([]);
  const [collections, setCollections] = useState<Option[]>([]);

  useEffect(() => {
    supabase.from("products").select("id, name").eq("active", true).order("name").then(({ data }) => setProducts(data ?? []));
    supabase.from("collections").select("id, name").eq("active", true).order("position").then(({ data }) => setCollections(data ?? []));
  }, [supabase]);

  if (!settings) return <p className="text-cinza">Carregando…</p>;

  return (
    <>
      <PageTitle title="Capa" text="A primeira coisa que o cliente vê. Troque a foto e a frase quando lançar uma coleção ou mudar a campanha." />

      <div className="grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6">
        <Section
          title="Fotos da capa"
          text="Sem foto, a capa mostra a camiseta em destaque desenhada. Use fotos de campanha: alguém vestindo a Cortez, com o rosto ou o peito no centro."
        >
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <PhotoInput
              label="Computador (horizontal, ex.: 2000 × 1500)"
              aspect="aspect-[4/3]"
              folder="capa"
              value={settings.heroImage}
              onChange={(heroImage) => update({ heroImage })}
            />
            <PhotoInput
              label="Celular (vertical, ex.: 1200 × 1500)"
              aspect="aspect-[4/5]"
              folder="capa"
              value={settings.heroImageMobile}
              onChange={(heroImageMobile) => update({ heroImageMobile })}
            />
          </div>
          <p className="text-[13px] text-cinza">Se enviar só uma, ela é usada nos dois.</p>
        </Section>

        <Section title="Textos">
          <Field label="Linha de cima (pequena, dourada)">
            <input value={settings.heroEyebrow} onChange={(e) => update({ heroEyebrow: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Frase principal">
            <input value={settings.heroTitle} onChange={(e) => update({ heroTitle: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Texto de apoio">
            <textarea rows={2} value={settings.heroSubtitle} onChange={(e) => update({ heroSubtitle: e.target.value })} className={textareaCls} />
          </Field>
        </Section>

        <Section title="Destaques da página inicial">
          <Field label="Camiseta da capa" hint="Aparece no botão “Ver a …” e no desenho, quando não há foto.">
            <select value={settings.heroProductId ?? ""} onChange={(e) => update({ heroProductId: e.target.value || null })} className={inputCls}>
              <option value="">A mais vendida (automático)</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Vitrine logo abaixo da capa" hint="Mostra até 4 camisetas da coleção escolhida.">
            <select value={settings.homeCollectionId ?? ""} onChange={(e) => update({ homeCollectionId: e.target.value || null })} className={inputCls}>
              <option value="">Mais vendidas (automático)</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>Coleção {c.name}</option>
              ))}
            </select>
          </Field>
        </Section>
      </div>

      <SaveBar busy={busy} dirty={dirty} onSave={save} />
    </>
  );
}
