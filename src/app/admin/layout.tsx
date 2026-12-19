import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

// O painel não aparece no Google.
export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  // O painel roda todo no navegador (depende do login), então não há o que
  // pré-montar no servidor: o Suspense deixa o Next.js entregar só a moldura.
  return (
    <Suspense fallback={<p className="p-10 text-cinza">Carregando o painel…</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
