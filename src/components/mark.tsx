export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#1c1712" />
      <path
        d="M16 44V24h10.5a8 8 0 0 1 0 16H22"
        fill="none"
        stroke="#f3ecdf"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M22 32h4" fill="none" stroke="#f3ecdf" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="46" cy="22" r="4" fill="#e08a55" />
      <path d="M40 46h14" stroke="#e08a55" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
