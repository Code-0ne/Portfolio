export function Edge({
  d,
  layer,
  lit,
  signal,
}: {
  d: string;
  layer: number;
  lit: boolean | null;
  signal: boolean;
}) {
  return (
    <g
      className={
        "l" + layer + (lit === false ? " faded" : lit ? " active" : "")
      }
    >
      <path d={d} fill="none" stroke="currentColor" />
      {signal && lit !== false && (
        <circle r="2.5" fill="currentColor">
          <animateMotion
            path={d}
            dur={lit ? "1.5s" : "5s"}
            repeatCount={lit ? "2" : "indefinite"}
          />
        </circle>
      )}
    </g>
  );
}
