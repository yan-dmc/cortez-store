"use client";

import { useEffect, useMemo, useState } from "react";
import { defaultSettings, settingsFromRow, settingsToRow, type SettingsRow } from "@/lib/rows";
import type { StoreSettings } from "@/lib/types";
import { useAdmin } from "./AdminShell";
import { useUnsavedWarning } from "./ui";

// Lê e grava a linha única de configurações (capa e filtros).
export function useSettings() {
  const { supabase, publish, notify } = useAdmin();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        const s = data ? settingsFromRow(data as SettingsRow) : defaultSettings;
        setSettings(s);
        setSaved(JSON.stringify(s));
      });
  }, [supabase]);

  const dirty = useMemo(() => !!settings && JSON.stringify(settings) !== saved, [settings, saved]);
  useUnsavedWarning(dirty);

  async function save() {
    if (!settings) return;
    setBusy(true);
    const { error } = await supabase
      .from("store_settings")
      .upsert({ id: 1, ...settingsToRow(settings), updated_at: new Date().toISOString() });
    if (error) notify(error.message, "error");
    else {
      setSaved(JSON.stringify(settings));
      try {
        await publish();
        notify("Publicado na loja");
      } catch (e) {
        notify((e as Error).message, "error");
      }
    }
    setBusy(false);
  }

  const update = (patch: Partial<StoreSettings>) => setSettings((s) => s && { ...s, ...patch });
  return { settings, update, save, busy, dirty };
}
