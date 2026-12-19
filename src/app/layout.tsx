import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { Blade } from "@/components/Blade";
import { BottomNav } from "@/components/BottomNav";
import { CartProvider } from "@/components/CartProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { site } from "@/lib/site";
import "./globals.css";

// Cormorant Garamond (títulos) é da mesma família de letra do logotipo.
// DM Sans (texto e botões) é limpa e fácil de ler no celular.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: `${site.name} · Escolha a sua armadura`, template: `%s · ${site.name}` },
  description: site.description,
  appleWebApp: { title: site.name, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0b0a09",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <CartProvider>
          <div className="relative flex flex-1 flex-col overflow-x-clip pb-[72px] lg:pb-0">
            <Blade />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <BottomNav />
        </CartProvider>
      </body>
    </html>
  );
}
