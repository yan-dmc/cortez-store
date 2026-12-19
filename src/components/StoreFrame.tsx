import { Blade } from "./Blade";
import { BottomNav } from "./BottomNav";
import { Footer } from "./Footer";
import { Header } from "./Header";

// Cabeçalho, rodapé e barra do celular da loja. O painel /admin não usa.
export function StoreFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="relative flex flex-1 flex-col overflow-x-clip">
        <Blade />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <BottomNav />
    </>
  );
}
