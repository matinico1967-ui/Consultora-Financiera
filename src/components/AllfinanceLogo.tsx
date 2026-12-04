interface AllfinanceLogoProps {
  size?: number;
  className?: string;
}

/**
 * Compact circular Allfinance emblem featuring financial symbols inside a circle:
 * outer precision ring, rising financial bar columns, ascending trend vector, and orbital currency arc.
 */
export function AllfinanceLogo({ size = 36, className = '' }: AllfinanceLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Outer circular institutional seal */}
      <circle cx="20" cy="20" r="18.5" fill="#022C22" stroke="#34D399" strokeWidth="1.6" />
      <circle
        cx="20"
        cy="20"
        r="15.25"
        stroke="#334155"
        strokeWidth="0.75"
        strokeDasharray="2 2"
      />

      {/* Financial growth bars */}
      <rect x="11.5" y="21.5" width="3.2" height="7" rx="0.8" fill="#94A3B8" />
      <rect x="16.4" y="18" width="3.2" height="10.5" rx="0.8" fill="#CBD5E1" />
      <rect x="21.3" y="14.5" width="3.2" height="14" rx="0.8" fill="#10B981" />

      {/* Ascending trend arrow & coin node */}
      <path
        d="M11 17.5L17.5 13L22 15.2L28.5 9.5"
        stroke="#F8FAFC"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.8 9.5H28.5V13.2"
        stroke="#F8FAFC"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle dollar/currency accent arc */}
      <circle cx="27.2" cy="25.5" r="3.4" fill="#047857" stroke="#ECFDF5" strokeWidth="1" />
      <path
        d="M27.2 23.6V27.4M26.2 24.5C26.2 24.1 26.6 23.9 27.2 23.9C27.8 23.9 28.2 24.1 28.2 24.5C28.2 25 26.2 25.1 26.2 25.9C26.2 26.4 26.6 26.6 27.2 26.6C27.8 26.6 28.2 26.3 28.2 25.9"
        stroke="#ECFDF5"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
