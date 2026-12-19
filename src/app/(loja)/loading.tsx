// Mostrado enquanto uma página carrega.
export default function Loading() {
  return (
    <div className="page-x grid min-h-[50vh] place-items-center py-24" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <span className="size-12 animate-spin rounded-full border-2 border-line border-t-bronze" />
        <span className="text-cinza">Carregando…</span>
      </div>
    </div>
  );
}
