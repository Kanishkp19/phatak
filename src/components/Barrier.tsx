/** The railway barrier: raised when a payment can go ahead, lowered when it cannot. */
export function Barrier({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 320 112" className="w-full" aria-hidden="true">
      <defs>
        <pattern id="stripes" width="44" height="14" patternUnits="userSpaceOnUse" patternTransform="skewX(-20)">
          <rect width="44" height="14" fill="#fff" />
          <rect width="22" height="14" className="fill-stop" />
        </pattern>
      </defs>
      <path d="M0 108H320" className="stroke-ink" strokeWidth="4" />
      <g className={open ? "barrier-arm barrier-open" : "barrier-arm"}>
        <rect x="26" y="74" width="284" height="14" rx="4" fill="url(#stripes)" className="stroke-ink" strokeWidth="2" />
      </g>
      <rect x="12" y="40" width="28" height="68" rx="5" className="fill-ink" />
      <circle cx="26" cy="53" r="6.5" className={open ? "fill-white/20" : "fill-stop lamp"} />
      <circle cx="26" cy="70" r="6.5" className={open ? "fill-go" : "fill-white/20"} />
    </svg>
  );
}
