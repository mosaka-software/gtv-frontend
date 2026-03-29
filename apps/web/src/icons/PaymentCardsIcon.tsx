interface IconProps {
  className?: string;
}

export function PaymentCardsIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect x="16" y="28" width="56" height="40" rx="6" fill="#9BA690" opacity="0.2" />
      <rect x="24" y="20" width="56" height="40" rx="6" fill="#9BA690" opacity="0.4" />
      <rect x="32" y="12" width="56" height="40" rx="6" fill="#9BA690" />
      <circle cx="72" cy="24" r="10" fill="#8A9580" />
      <path d="M68 24h8M72 20v8" stroke="#000" strokeWidth="2" strokeLinecap="round" />
      <rect x="40" y="36" width="16" height="2" rx="1" fill="#000" opacity="0.4" />
      <rect x="40" y="42" width="24" height="2" rx="1" fill="#000" opacity="0.25" />
    </svg>
  );
}
