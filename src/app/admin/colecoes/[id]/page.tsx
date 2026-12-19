import { Suspense } from "react";
import { CollectionEditor } from "@/components/admin/CollectionEditor";

// /admin/colecoes/nova cria; /admin/colecoes/<id> edita.
export default function AdminCollectionPage() {
  return (
    <Suspense fallback={<p className="text-cinza">Carregando…</p>}>
      <CollectionEditor />
    </Suspense>
  );
}
