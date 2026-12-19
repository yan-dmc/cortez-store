import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { STORE_TAG } from "@/lib/products";

// O painel chama esta rota depois de cada alteração salva.
// Ela confere se quem chamou é administrador (pelo login do Supabase)
// e apaga o cache da loja, para a mudança aparecer na próxima visita.
export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!url || !key || !token) return Response.json({ ok: false }, { status: 401 });

  // Cliente "em nome" de quem está logado: o banco só diz true se for admin.
  const supabase = createClient(url, key, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || isAdmin !== true) return Response.json({ ok: false }, { status: 403 });

  // expire: 0 = a próxima visita espera os dados novos (não mostra os antigos).
  revalidateTag(STORE_TAG, { expire: 0 });
  // E as páginas já montadas da loja (capa, vitrine, camisetas, coleções):
  // sem isto, a primeira visita depois da mudança ainda veria a versão antiga.
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
