"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente do Supabase para o painel /admin, no navegador.
// Diferente de supabase.ts (usado pelo site), este guarda o login
// no aparelho, para você não precisar entrar toda vez.
// A segurança não depende desta tela: o banco (RLS, em supabase/schema.sql)
// só aceita alterações de quem está na tabela "admins".
let client: SupabaseClient | null | undefined;

export function getBrowserSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: true, storageKey: "cortez-admin" } }) : null;
  return client;
}

export const PHOTO_BUCKET = "fotos";

// Reduz a foto no próprio navegador antes de enviar (no máximo 2000 px no
// lado maior). Fotos de celular têm 4 a 12 MB; assim ficam com ~400 KB,
// o upload é rápido e o espaço grátis do Supabase dura muito mais.
async function shrink(file: File, max = 2000): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const keepAlpha = file.type === "image/png" || file.type === "image/webp";
  const type = keepAlpha ? "image/webp" : "image/jpeg";
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), type, 0.86));
}

// Envia uma foto para o Storage e devolve o link público.
export async function uploadPhoto(supabase: SupabaseClient, file: File, folder: string): Promise<string> {
  const blob = await shrink(file);
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}
