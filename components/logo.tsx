export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <g transform="translate(2, 2)">
        <circle cx="30" cy="35" r="28" fill="#FFC0CB" />
        <path d="M12,12 Q18,2 25,10 Z" fill="#FFC0CB" />
        <path d="M48,12 Q42,2 35,10 Z" fill="#FFC0CB" />
        <ellipse cx="30" cy="42" rx="12" ry="8" fill="#F49CAE" />
        <circle cx="26" cy="42" r="2" fill="#FFFFFF" opacity="0.7" />
        <circle cx="34" cy="42" r="2" fill="#FFFFFF" opacity="0.7" />
        <circle cx="20" cy="30" r="2.5" fill="#333333" />
        <circle cx="40" cy="30" r="2.5" fill="#333333" />
      </g>
    </svg>
  );
}
