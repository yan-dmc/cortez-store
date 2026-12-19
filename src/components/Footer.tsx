import { ContactButtons } from "./ContactButtons";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl text-cream">Cortez Store</p>
          <p className="text-sm text-cream/60">Fale com a gente pelo WhatsApp ou Instagram.</p>
        </div>
        <ContactButtons />
      </div>
    </footer>
  );
}
