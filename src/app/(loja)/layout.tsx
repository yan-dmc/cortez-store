import { StoreFrame } from "@/components/StoreFrame";

// As páginas da loja ficam no grupo (loja): o nome entre parênteses não
// entra no endereço. Assim elas dividem o cabeçalho e o rodapé, e o painel
// /admin fica de fora com o seu próprio menu.
export default function StoreLayout({ children }: LayoutProps<"/">) {
  return <StoreFrame>{children}</StoreFrame>;
}
