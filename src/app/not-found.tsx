import Link from "next/link";
import { StoreFrame } from "@/components/StoreFrame";

// Endereços que não existem em lugar nenhum caem aqui, fora do grupo (loja):
// por isso esta versão monta o cabeçalho e o rodapé por conta própria.
export default function NotFound() {
  return (
    <StoreFrame>
      <section className="page-x py-24 text-center">
        <h1 className="font-display text-[56px] leading-none font-semibold">Página não encontrada</h1>
        <p className="mt-4 text-cinza">Essa camiseta ou página não existe mais.</p>
        <Link href="/camisetas" className="mt-8 inline-flex h-14 items-center rounded-full bg-bronze px-8 font-bold text-tinta">Ver camisetas</Link>
      </section>
    </StoreFrame>
  );
}
