/** The railway barrier: raised when a payment can go ahead, lowered while it waits. */
export function Barrier({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 320 110" className="w-full" aria-hidden="true">
      <defs>
        <pattern id="stripes" width="44" height="14" patternUnits="userSpaceOnUse" patternTransform="skewX(-20)">
          <rect width="44" height="14" fill="#fff" />
          <rect width="22" height="14" className="fill-stop" />
        </pattern>
      </defs>
      <g className="barrier-arm" style={{ transform: `rotate(${open ? -13 : 0}deg)` }}>
        <rect x="26" y="74" width="284" height="14" rx="4" fill="url(#stripes)" className="stroke-ink" strokeWidth="2" />
      </g>
      <rect x="14" y="58" width="24" height="50" rx="4" className="fill-ink" />
      <circle cx="26" cy="72" r="6" className={open ? "fill-go" : "fill-stop"} />
      <rect y="106" width="320" height="4" className="fill-ink" />
    </svg>
  );
}
