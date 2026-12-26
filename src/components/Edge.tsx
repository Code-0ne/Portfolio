export function Edge({
  d,
  layer,
  lit,
  signal,
  traced,
}: {
  d: string;
  layer: number;
  lit: boolean | null;
  signal: boolean;
  traced: boolean;
}) {
  return (
    <g
      data-traced={traced || undefined}
      className={
        "l" + layer + (lit === false ? " faded" : lit ? " active" : "")
      }
    >
      <path pathLength={1} d={d} fill="none" stroke="currentColor" />
      <path
        className="growing"
        pathLength={1}
        d={d}
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        visibility="hidden"
      />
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
