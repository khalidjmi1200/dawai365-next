// src/app/components/shared/PaymentBadges.tsx
export default function PaymentBadges() {
  const badge = "h-6 w-auto rounded-md bg-white/95 px-2 py-1 shadow";

  return (
    <div className="flex items-center gap-3 opacity-90">
      {/* VISA */}
      <svg viewBox="0 0 48 24" className={badge} aria-label="Visa">
        <rect width="48" height="24" rx="4" fill="#1a1f2e" />
        <text x="24" y="16" fontFamily="Arial,Helvetica,sans-serif" fontSize="12" textAnchor="middle" fill="#fff" fontWeight="700">VISA</text>
      </svg>

      {/* MasterCard */}
      <svg viewBox="0 0 48 24" className={badge} aria-label="Mastercard">
        <rect width="48" height="24" rx="4" fill="#1a1f2e" />
        <circle cx="20" cy="12" r="6.5" fill="#EB001B" />
        <circle cx="28" cy="12" r="6.5" fill="#F79E1B" />
      </svg>

      {/* American Express */}
      <svg viewBox="0 0 64 24" className={badge} aria-label="American Express">
        <rect width="64" height="24" rx="4" fill="#0077C1" />
        <text x="32" y="15" fontFamily="Arial,Helvetica,sans-serif" fontSize="8.5" textAnchor="middle" fill="#fff" fontWeight="700">AMERICAN EXPRESS</text>
      </svg>

      {/* Apple Pay */}
      <svg viewBox="0 0 64 24" className={badge} aria-label="Apple Pay">
        <rect width="64" height="24" rx="4" fill="#111" />
        <path d="M15.8 9.1c-.3 1-.8 1.9-1.5 2.6-.7.7-1.6 1.1-2.6 1-.1-1 .3-2 .9-2.8.7-.8 1.7-1.3 2.7-1.4.2.2.4.4.5.6zM18 6.4c-.7.9-1.6 1.4-2.5 1.3-.2-1 .3-2 .9-2.7.7-.8 1.7-1.2 2.6-1.3.1 1-.3 2-.9 2.7z" fill="#fff"/>
        <text x="38" y="16" fontFamily="Arial,Helvetica,sans-serif" fontSize="11" fill="#fff" fontWeight="700">Pay</text>
      </svg>

      {/* BNPL placeholders until you add real logos */}
      <span className={`${badge} text-[11px] font-semibold`}>Tabby</span>
      <span className={`${badge} text-[11px] font-semibold`}>Tamara</span>
    </div>
  );
}
