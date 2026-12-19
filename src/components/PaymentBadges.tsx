import { paymentMethods } from "@/lib/policies";

// Formas de pagamento como etiquetas de texto (sem logotipos de terceiros).
export function PaymentBadges({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Formas de pagamento">
      {paymentMethods.map((m) => (
        <li key={m} className="rounded-[3px] border border-line bg-pedra px-2 py-1 text-[12px] font-medium text-osso/85">
          {m}
        </li>
      ))}
    </ul>
  );
}
