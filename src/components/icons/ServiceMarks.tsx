/** Pictogrammes maintenance professionnelle & réparation à domicile. */

type IconProps = { className?: string; size?: number };

/** Engrenage + outil — maintenance / atelier / équipements. */
export function IconIndustrialMaintenance({ className = "", size = 48 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="32" cy="32" r="27" fill="currentColor" opacity="0.1" />
      <circle cx="32" cy="32" r="11" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M32 15v8M32 41v8M15 32h8M41 32h8M21.2 21.2l5.7 5.7M37.1 37.1l5.7 5.7M21.2 42.8l5.7-5.7M37.1 26.9l5.7-5.7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M44 40l10 10"
        stroke="var(--axia-accent)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M50 36l8 8-2 2-8-8"
        stroke="var(--axia-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

/** Maison + clé — intervention chez le client / à domicile. */
export function IconHomeRepair({ className = "", size = 48 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="32" cy="32" r="27" fill="currentColor" opacity="0.1" />
      <path
        d="M32 14L12 30v22h40V30L32 14z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.07"
      />
      <path
        d="M25 52V36h14v16"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M38 22h10v6h-3v5h-6v-5h-3v-6z"
        fill="var(--axia-accent)"
        stroke="var(--axia-accent)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="25" r="3.5" stroke="var(--axia-accent)" strokeWidth="2" fill="none" />
    </svg>
  );
}

/** Logo compact : maison + clé à molette (marque Axia). */
export function MarkHouseWrench({ className = "", size = 56 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="5" y="5" width="54" height="54" rx="14" fill="currentColor" opacity="0.14" />
      <path
        d="M32 15L14 29v23h36V29L32 15z"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path
        d="M26 52V37h12v15"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M36 24h12v5h-4v6h-6v-6h-4v-5z"
        fill="var(--axia-accent)"
      />
      <circle cx="44" cy="26.5" r="4" stroke="var(--axia-accent)" strokeWidth="2.2" fill="none" />
      <path
        d="M40 30 L34 36"
        stroke="var(--axia-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
