import { site, whatsappLink } from "@/lib/site";

export function ContactButtons({ message = "Olá! Vim pelo site da Cortez Store." }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={whatsappLink(message)}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-cream/30 px-5 py-2 text-sm text-cream hover:bg-cream hover:text-ink"
      >
        WhatsApp
      </a>
      <a
        href={site.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-cream/30 px-5 py-2 text-sm text-cream hover:bg-cream hover:text-ink"
      >
        Instagram
      </a>
    </div>
  );
}
