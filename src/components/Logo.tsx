// The mark: a phone whose screen shows a prompt, in the site's four accent colours.
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <rect x={6} y={2.5} width={20} height={27} rx={4.5} fill="none" stroke="currentColor" strokeWidth={2.5} />
      <path d="M10.5 11.5l4 3.5-4 3.5" fill="none" stroke="#e8731a" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 18.5h5" stroke="#2e9b57" strokeWidth={2.8} strokeLinecap="round" />
      <circle cx={16} cy={25.5} r={1.4} fill="#2563c9" />
    </svg>
  );
}
