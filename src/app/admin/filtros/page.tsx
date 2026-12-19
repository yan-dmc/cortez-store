"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminShell";
import { Field, PageTitle, SaveBar, Section, Toggle, inputCls } from "@/components/admin/ui";
import { useSettings } from "@/components/admin/useSettings";
import type { ColorVariant, FilterToggles } from "@/lib/types";

const toggles: { key: keyof FilterToggles; label: string; hint: string }[] = [
  { key: "collections", label: "Coleções", hint: "Atalhos com o nome de cada coleção no topo da vitrine." },
  { key: "colors", label: "Cores", hint: "A fileira de bolinhas com as cores em estoque." },
  { key: "sizes", label: "Tamanho", hint: "Mostra só o que tem estoque no tamanho escolhido." },
  { key: "fit", label: "Modelagem", hint: "Regular ou oversized." },
  { key: "price", label: "Preço", hint: "Duas faixas, divididas no valor abaixo." },
  { key: "stock", label: "Só com estoque", hint: "Esconde as camisetas esgotadas." },
];

export default function AdminFilters() {
  const { supabase } = useAdmin();
  const { settings, update, save, busy, dirty } = useSettings();
  const [colors, setColors] = useState<{ name: string; hex: string }[]>([]);
  const [split, setSplit] = useState("");

  // Todas as cores cadastradas nos produtos, sem repetir o nome.
  useEffect(() => {
    supabase
      .from("products")
      .select("colors")
      .then(({ data }) => {
        const map = new Map<string, string>();
        for (const row of data ?? []) for (const c of row.colors as ColorVariant[]) if (!map.has(c.name)) map.set(c.name, c.hex);
        setColors([...map].map(([name, hex]) => ({ name, hex })));
      });
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preenche o campo quando a configuração chega
    if (settings && !split) setSplit(String(settings.priceSplitCents / 100));
  }, [settings, split]);

  if (!settings) return <p className="text-cinza">Carregando…</p>;

  return (
    <>
      <PageTitle title="Filtros" text="Escolha o que aparece na página Camisetas. Com poucos produtos, menos filtros deixam a vitrine mais limpa." />

      <div className="grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-6">
        <Section title="Filtros visíveis">
          {toggles.map((t) => (
            <Toggle
              key={t.key}
              label={t.label}
              hint={t.hint}
              checked={settings.filters[t.key]}
              onChange={(v) => update({ filters: { ...settings.filters, [t.key]: v } })}
            />
          ))}
        </Section>

        <Section title="Faixas de preço">
          <Field label="Dividir em (R$)" hint={`Fica “Até R$ ${(settings.priceSplitCents / 100 - 0.01).toFixed(2).replace(".", ",")}” e “A partir de R$ ${(settings.priceSplitCents / 100).toFixed(2).replace(".", ",")}”.`}>
            <input
              inputMode="decimal"
              value={split}
              onChange={(e) => {
                setSplit(e.target.value);
                const n = Number(e.target.value.replace(",", "."));
                if (n > 0) update({ priceSplitCents: Math.round(n * 100) });
              }}
              className={`${inputCls} w-40`}
            />
          </Field>
        </Section>

        <Section title="Cores no filtro" text="Desmarque uma cor para tirá-la do filtro (a camiseta continua à venda). Só aparecem cores com estoque.">
          {colors.length === 0 ? (
            <p className="text-[14px] text-cinza">Cadastre produtos para escolher as cores.</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {colors.map((c) => {
                const shown = !settings.hiddenColors.includes(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    aria-pressed={shown}
                    onClick={() =>
                      update({ hiddenColors: shown ? [...settings.hiddenColors, c.name] : settings.hiddenColors.filter((n) => n !== c.name) })
                    }
                    className={`flex h-11 items-center gap-2 rounded-full pr-4 pl-1.5 text-[14px] ${shown ? "border border-bronze" : "border border-borda opacity-45 line-through"}`}
                  >
                    <span className="size-8 rounded-full border border-black/30" style={{ background: c.hex }} />
                    {c.name}
                  </button>
                );
              })}
            </div>
          )}
        </Section>
      </div>

      <SaveBar busy={busy} dirty={dirty} onSave={save} />
    </>
  );
}
