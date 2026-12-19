"use client";

// Moldura do painel: confere o login, mostra o menu e oferece a todas as
// telas o cliente do Supabase e a função "publish" (atualiza o site).

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { inputCls, primaryBtn } from "./ui";

type AdminContext = {
  supabase: SupabaseClient;
  // Depois de salvar: apaga o cache da loja para a mudança aparecer no site.
  publish: () => Promise<void>;
  notify: (message: string, tone?: "ok" | "error") => void;
};

const Ctx = createContext<AdminContext | null>(null);

export function useAdmin() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAdmin precisa estar dentro do painel");
  return ctx;
}

const nav = [
  { href: "/admin", label: "Resumo" },
  { href: "/admin/produtos", label: "Produtos" },
  { href: "/admin/capa", label: "Capa" },
  { href: "/admin/colecoes", label: "Coleções" },
  { href: "/admin/filtros", label: "Filtros" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const supabase = getBrowserSupabase();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | undefined>(undefined);
  const [toast, setToast] = useState<{ message: string; tone: "ok" | "error" } | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  // O banco responde se este e-mail está na tabela "admins".
  useEffect(() => {
    if (!supabase || !session) return;
    let alive = true;
    supabase.rpc("is_admin").then(({ data }) => alive && setIsAdmin(data === true));
    return () => {
      alive = false;
    };
  }, [supabase, session]);

  const notify = useCallback((message: string, tone: "ok" | "error" = "ok") => {
    setToast({ message, tone });
    window.setTimeout(() => setToast((t) => (t?.message === message ? null : t)), 4000);
  }, []);

  const publish = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    const res = await fetch("/api/admin/publicar", {
      method: "POST",
      headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` },
    });
    if (!res.ok) throw new Error("Salvo, mas o site não foi atualizado. Ele se atualiza sozinho em algumas horas.");
  }, [supabase]);

  if (!supabase) return <SetupNeeded />;
  if (session === undefined || (session && isAdmin === undefined)) {
    return <Centered><p className="text-cinza">Carregando o painel…</p></Centered>;
  }
  if (!session) return <Login supabase={supabase} />;
  if (!isAdmin) {
    return (
      <Centered>
        <h1 className="font-display text-[36px] font-semibold">Sem acesso</h1>
        <p className="mt-3 text-cinza">
          O e-mail <strong className="text-osso">{session.user.email}</strong> não está na lista de administradores. Adicione-o à tabela{" "}
          <code>admins</code> no Supabase (veja o final de <code>supabase/schema.sql</code>).
        </p>
        <button onClick={() => supabase.auth.signOut()} className={`${primaryBtn} mt-6`}>Sair</button>
      </Centered>
    );
  }

  return (
    <Ctx.Provider value={{ supabase, publish, notify }}>
      <div className="flex min-h-svh flex-col lg:flex-row">
        <aside className="border-b border-line bg-pedra lg:sticky lg:top-0 lg:h-svh lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between gap-4 px-5 py-4 lg:block lg:py-6">
            <Link href="/admin" className="flex items-center gap-3">
              <Image src="/brand/capacete-dourado.png" alt="" width={148} height={160} className="h-8 w-auto" />
              <span className="font-display text-[22px] leading-none font-semibold">Painel Cortez</span>
            </Link>
            <a href="/" target="_blank" rel="noopener" className="text-[14px] text-bronze underline-offset-4 hover:underline lg:mt-4 lg:inline-block">
              Ver a loja ↗
            </a>
          </div>
          <nav aria-label="Painel" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3">
            {nav.map((n) => {
              const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`shrink-0 rounded-[3px] px-3 py-2.5 text-[15px] ${active ? "bg-bronze font-bold text-tinta" : "hover:bg-card"}`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden px-5 py-4 text-[13px] text-cinza lg:absolute lg:bottom-0 lg:block">
            <p className="truncate">{session.user.email}</p>
            <button onClick={() => supabase.auth.signOut()} className="mt-1 text-bronze hover:underline">Sair</button>
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-5 pt-6 pb-28 lg:px-10 lg:pt-10">{children}</main>
      </div>
      {toast && (
        <div
          role="status"
          className={`fixed bottom-24 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-full px-5 py-3 text-[15px] font-bold shadow-xl lg:bottom-8 ${
            toast.tone === "ok" ? "bg-osso text-tinta" : "bg-[#B3261E] text-white"
          }`}
        >
          {toast.message}
        </div>
      )}
    </Ctx.Provider>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto grid min-h-svh w-full max-w-md content-center px-5 py-16">{children}</div>;
}

function Login({ supabase }: { supabase: SupabaseClient }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError(error.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : error.message);
    setBusy(false);
  }

  return (
    <Centered>
      <Image src="/brand/logo-branco.png" alt="Cortez Store" width={410} height={284} className="h-14 w-auto self-start" />
      <h1 className="mt-8 font-display text-[40px] leading-none font-semibold">Painel da loja</h1>
      <p className="mt-2 text-cinza">Entre para editar produtos, capa, coleções e filtros.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-[14px] font-bold">E-mail</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[14px] font-bold">Senha</span>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
        </label>
        {error && <p role="alert" className="text-[14px] text-[#F08A7E]">{error}</p>}
        <button disabled={busy} className={`${primaryBtn} w-full`}>{busy ? "Entrando…" : "Entrar"}</button>
      </form>
    </Centered>
  );
}

function SetupNeeded() {
  return (
    <Centered>
      <h1 className="font-display text-[40px] leading-none font-semibold">Falta ligar o Supabase</h1>
      <p className="mt-4 text-cinza">
        O painel guarda tudo no Supabase. Preencha <code>NEXT_PUBLIC_SUPABASE_URL</code> e <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> no{" "}
        <code>.env.local</code> (e na Vercel), rode <code>supabase/schema.sql</code> no SQL Editor e recarregue esta página. O passo a passo está no
        README, em “Painel da loja”.
      </p>
    </Centered>
  );
}
