"use client";

// Peças de formulário reaproveitadas em todas as telas do painel.

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { uploadPhoto } from "@/lib/supabase-browser";
import { useAdmin } from "./AdminShell";

export const inputCls =
  "h-11 w-full rounded-[3px] border border-borda bg-card px-3 text-[15px] text-osso placeholder:text-cinza/70 focus:border-bronze focus:outline-none";
export const textareaCls =
  "w-full rounded-[3px] border border-borda bg-card px-3 py-2.5 text-[15px] leading-relaxed text-osso placeholder:text-cinza/70 focus:border-bronze focus:outline-none";
export const primaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-bronze px-6 font-bold text-tinta hover:brightness-110 disabled:opacity-50";
export const secondaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-borda px-5 font-medium hover:border-bronze disabled:opacity-50";
export const dangerBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#B3261E]/70 px-5 font-medium text-[#F08A7E] hover:bg-[#B3261E] hover:text-white";

export function PageTitle({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[40px] leading-none font-semibold lg:text-[48px]">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-cinza">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export function Section({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[3px] border border-line bg-pedra/50 p-5 lg:p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="mt-1 text-[14px] text-cinza">{text}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[14px] font-bold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[13px] text-cinza">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block font-bold">{label}</span>
        {hint && <span className="block text-[13.5px] text-cinza">{hint}</span>}
      </span>
      <span className="relative shrink-0">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="block h-7 w-12 rounded-full bg-borda transition peer-checked:bg-bronze peer-focus-visible:ring-2 peer-focus-visible:ring-osso" />
        <span className="absolute top-1 left-1 size-5 rounded-full bg-osso transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

// Barra fixa embaixo com o botão de salvar: sempre à mão em formulários longos.
export function SaveBar({ busy, dirty, onSave, children }: { busy: boolean; dirty: boolean; onSave: () => void; children?: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-tinta/95 backdrop-blur lg:left-60">
      <div className="flex items-center justify-end gap-3 px-5 py-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:px-10">
        <span className="mr-auto text-[14px] text-cinza">{dirty ? "Alterações não salvas" : "Tudo salvo"}</span>
        {children}
        <button onClick={onSave} disabled={busy || !dirty} className={primaryBtn}>
          {busy ? "Salvando…" : "Salvar e publicar"}
        </button>
      </div>
    </div>
  );
}

// Uma foto: mostra a atual, envia uma nova (já reduzida) ou remove.
export function PhotoInput({
  value,
  onChange,
  folder,
  label,
  aspect = "aspect-[4/5]",
  className = "",
}: {
  value: string;
  onChange: (url: string) => void;
  folder: string;
  label: string;
  aspect?: string;
  className?: string;
}) {
  const { supabase, notify } = useAdmin();
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const id = useId();

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadPhoto(supabase, file, folder));
    } catch (e) {
      notify(`Não deu para enviar a foto: ${(e as Error).message}`, "error");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className={className}>
      <span className="mb-1.5 block text-[13px] font-bold">{label}</span>
      <div
        className={`relative ${aspect} overflow-hidden rounded-[3px] border border-dashed border-borda bg-card`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
      >
        {value ? (
          <Image src={value} alt={label} fill sizes="240px" className="object-cover" unoptimized />
        ) : (
          <label htmlFor={id} className="absolute inset-0 grid cursor-pointer place-items-center p-2 text-center text-[13px] text-cinza hover:text-bronze">
            {busy ? "Enviando…" : "Toque para enviar ou arraste a foto aqui"}
          </label>
        )}
        {busy && value && <div className="absolute inset-0 grid place-items-center bg-tinta/70 text-[13px]">Enviando…</div>}
      </div>
      <input id={id} ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
      {value && (
        <div className="mt-1.5 flex gap-3 text-[13px]">
          <label htmlFor={id} className="cursor-pointer text-bronze hover:underline">Trocar</label>
          <button type="button" onClick={() => onChange("")} className="text-cinza hover:text-osso">Remover</button>
        </div>
      )}
    </div>
  );
}

// Evita perder alterações ao fechar a aba sem salvar.
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}
