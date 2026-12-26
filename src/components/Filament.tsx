// The strands converge at the same points so the contact section continues
// the neural path without adding another scroll-controlled canvas.
export function Filament() {
  return (
    <svg
      className="filament"
      viewBox="0 0 1200 250"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="strand" x1="0" x2="1">
          <stop stopColor="var(--one)" />
          <stop offset=".5" stopColor="var(--two)" />
          <stop offset="1" stopColor="var(--three)" />
        </linearGradient>
        <radialGradient id="spark">
          <stop stopColor="var(--text)" />
          <stop offset=".14" stopColor="var(--one)" />
          <stop offset="1" stopColor="var(--one)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke="url(#strand)" fill="none">
        {Array.from({ length: 32 }, (_, j) => {
          const a = (j * Math.PI) / 16;
          return (
            <path
              key={j}
              opacity={0.23 + 0.1 * Math.cos(a)}
              strokeWidth={0.9}
              d={`M-10 100 Q120 ${95 + 140 * Math.cos(a)} 255 132 C360 ${130 + 137 * Math.sin(a)} 475 ${45 + 113 * Math.cos(a)} 600 116 C740 ${210 + 135 * Math.sin(a)} 826 ${95 + 140 * Math.cos(a)} 967 130 Q1100 ${105 + 134 * Math.sin(a)} 1210 96`}
            />
          );
        })}
        <path
          className="pulseLine"
          strokeWidth="2"
          d="M-10 100 Q120 95 255 132 C360 130 475 45 600 116 C740 210 826 95 967 130 Q1100 105 1210 96"
        />
      </g>
      {[
        [255, 132],
        [600, 116],
        [967, 130],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="18" fill="url(#spark)" />
      ))}
    </svg>
  );
}
