// Static line drawing of the Neem Lounge Armchair, shown while the 3D view loads,
// when WebGL is not available, and for anyone who prefers reduced motion.
export function ChairFallback({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 300" role="img" aria-label="Neem Lounge Armchair, side view" className={className}>
      <g fill="none" stroke="#F2A65A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 250 L95 150" />
        <path d="M230 250 L215 150" />
        <path d="M80 150 L240 150" />
        <path d="M95 150 L120 50 L150 52 L130 150" opacity="0.55" />
        <path d="M60 128 L250 128" />
      </g>
      <rect x="96" y="132" width="132" height="18" rx="7" fill="#e9e1d3" opacity="0.9" />
      <rect x="112" y="72" width="26" height="54" rx="9" fill="#6f7a45" transform="rotate(14 125 99)" />
      <path d="M40 262 H280" stroke="#2a2d36" strokeWidth="2" />
    </svg>
  );
}
