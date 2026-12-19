import { Suspense } from "react";
import { ProductEditor } from "@/components/admin/ProductEditor";

// /admin/produtos/novo cria; /admin/produtos/<id> edita.
export default function AdminProductPage() {
  return (
    <Suspense fallback={<p className="text-cinza">Carregando…</p>}>
      <ProductEditor />
    </Suspense>
  );
}
