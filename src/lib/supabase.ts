import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cria o cliente do Supabase só se as variáveis de ambiente existirem.
// Assim o site funciona com os produtos de exemplo enquanto o banco
// ainda não foi configurado. As chaves ficam em .env.local (veja .env.example).
export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
