import Image from "next/image";
import Link from "next/link";
import { site, whatsappLink } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="page-x flex flex-wrap justify-between gap-16 pt-16 pb-28 lg:pb-[100px]">
        <div className="max-w-xs">
          <Image src="/brand/logo-dourado.png" alt="Cortez Store" width={410} height={284} className="h-24 w-auto" />
          <p className="mt-4 text-cinza">Camisetas masculinas.</p>
        </div>
        <div className="flex flex-wrap gap-x-20 gap-y-8 leading-8">
          <div>
            <div className="mb-2 font-bold">Loja</div>
            <Link href="/camisetas" className="block hover:text-bronze">Camisetas</Link>
            <Link href="/provador" className="block hover:text-bronze">A Roda de cores</Link>
            <Link href="/medidas" className="block hover:text-bronze">Guia de medidas</Link>
          </div>
          <div>
            <div className="mb-2 font-bold">Atendimento</div>
            <Link href="/medidas#trocas" className="block hover:text-bronze">Trocas e devoluções</Link>
            <Link href="/medidas#frete" className="block hover:text-bronze">Frete e prazos</Link>
            <a href={whatsappLink("Olá! Vim pelo site da Cortez Store.")} target="_blank" rel="noopener noreferrer" className="block hover:text-bronze">
              WhatsApp
            </a>
          </div>
          <div>
            <div className="mb-2 font-bold">Cortez</div>
            <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="block hover:text-bronze">
              Instagram {site.instagramHandle}
            </a>
            <Link href="/#loja" className="block hover:text-bronze">Loja física</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
