import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Undo2, X, Download } from "lucide-react";
import {
  createModel,
  dataset,
  patterns,
  type Pattern,
  type Sample,
} from "../lib/lab";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { resume } from "../data/profile";

const limit = 240;
// Join threshold crossings on a uniform grid. The shaded region shows
// where the model predicts class B; the line is the 50% contour.
function field(net: ReturnType<typeof createModel>) {
  const n = 80;
  let region = "",
    boundary = "";
  const row = (j: number) =>
    Array.from(
      { length: n + 1 },
      (_, i) => net.predict((2 * i) / n - 1, (2 * j) / n - 1) - 0.5,
    );
  let top = row(0);
  for (let j = 0; j < n; j++) {
    const bottom = row(j + 1);
    let start = 0;
    for (let i = 0; i <= n; i++) {
      if (i === n || top[i] < 0) {
        if (i > start)
          region +=
            "M" + start + " " + j + "h" + (i - start) + "v1H" + start + "Z";
        start = i + 1;
      }
      if (i === n) break;
      const a = top[i],
        b = top[i + 1],
        c = bottom[i + 1],
        d = bottom[i];
      const coords: string[] = [];
      const crosses = (p: number, q: number) => p >= 0 !== q >= 0;
      if (crosses(a, b)) coords.push(i + a / (a - b) + " " + j);
      if (crosses(b, c)) coords.push(i + 1 + " " + (j + b / (b - c)));
      if (crosses(d, c)) coords.push(i + d / (d - c) + " " + (j + 1));
      if (crosses(a, d)) coords.push(i + " " + (j + a / (a - d)));
      for (let k = 0; k < coords.length; k += 2)
        boundary += "M" + coords[k] + "L" + coords[k + 1];
    }
    top = bottom;
  }
  return { region, boundary };
}
function experiment(points: Sample[]) {
  const model = createModel();
  return { model, points, history: [model.measure(points).loss] };
}
export default function TrainMode({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const [pattern, pick] = useState<Pattern>("Moons");
  const [run, setRun] = useState(() => experiment(dataset("Moons")));
  const [label, choose] = useState<0 | 1>(0);
  const [running, play] = useState(false);
  const [cursor, move] = useState([0, 0]);
  const { model, points, history } = run;
  const { epoch, loss, correct } = model.measure(points);
  const done = epoch >= limit;
  const { region, boundary } = field(model);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (!running) return;
    const pause = () => {
      if (document.hidden) play(false);
    };
    const timer = setInterval(
      () => {
        if (document.hidden) return;
        for (
          let i = 0;
          i < (reduced ? limit : 3) && history.length <= limit;
          i++
        ) {
          model.step(points);
          history.push(model.measure(points).loss);
        }
        setRun({ model, points, history });
        if (history.length > limit) play(false);
      },
      reduced ? 1 : 55,
    );
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [running, reduced, model, points, history]);
  function reset(next: Sample[]) {
    play(false);
    setRun(experiment(next));
  }
  function add(x: number, y: number) {
    if (points.length < 128) reset([...points, { x, y, label }]);
  }
  const max = Math.max(...history);
  const clamp = (v: number) => Math.max(-0.96, Math.min(0.96, v));
  return (
    <dialog
      className="lab"
      ref={ref}
      aria-labelledby="lab-title"
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <div className="labBody">
        <div className="labHeading">
          <div>
            <small>2 inputs / 8 hidden / 1 output</small>
            <h2 id="lab-title">Neural lab</h2>
          </div>
          <a className="ml-auto" download="resume.pdf" href={resume}>
            <Download /> Resume
          </a>
          <button aria-label="Close lab" onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          Can one curve separate the circles from the diamonds? Train a tiny
          network right here in your browser.
        </p>
        <div className="labGrid">
          <div>
            <div className="choices">
              {patterns.map((t) => (
                <button
                  key={t}
                  aria-pressed={t === pattern}
                  onClick={() => {
                    pick(t);
                    reset(dataset(t));
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <svg
              className="field"
              viewBox="0 0 80 80"
              tabIndex={0}
              role="application"
              aria-label="Point editor. Use arrows to move and Enter to add the selected shape."
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  add(cursor[0], cursor[1]);
                  return;
                }
                if (!e.key.startsWith("Arrow")) return;
                e.preventDefault();
                move([
                  clamp(
                    cursor[0] +
                      (e.key === "ArrowLeft"
                        ? -0.05
                        : e.key === "ArrowRight"
                          ? 0.05
                          : 0),
                  ),
                  clamp(
                    cursor[1] +
                      (e.key === "ArrowUp"
                        ? -0.05
                        : e.key === "ArrowDown"
                          ? 0.05
                          : 0),
                  ),
                ]);
              }}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                add(
                  clamp((2 * (e.clientX - r.left)) / r.width - 1),
                  clamp((2 * (e.clientY - r.top)) / r.height - 1),
                );
              }}
            >
              <rect width="80" height="80" fill="var(--one)" opacity=".11" />
              <path
                d={region}
                fill="var(--three)"
                opacity=".3"
                shapeRendering="crispEdges"
              />
              {Array.from({ length: 7 }, (_, i) => (
                <path
                  key={i}
                  d={"M0 " + (i + 1) * 10 + "h80M" + (i + 1) * 10 + " 0v80"}
                  stroke="var(--sub)"
                  strokeWidth=".12"
                  opacity=".35"
                />
              ))}
              <path
                d={boundary}
                fill="none"
                stroke="var(--text)"
                strokeWidth=".38"
              />
              {points.map(({ x, y, label }, i) => (
                <g
                  key={i}
                  transform={
                    "translate(" + (x + 1) * 40 + " " + (y + 1) * 40 + ")"
                  }
                  stroke="var(--bg)"
                  strokeWidth=".3"
                >
                  {label ? (
                    <path
                      d="M-1.42 0 0-1.42 1.42 0 0 1.42Z"
                      fill="var(--three)"
                    />
                  ) : (
                    <circle r="1.15" fill="var(--one)" />
                  )}
                </g>
              ))}
              <circle
                className="cursor"
                cx={(cursor[0] + 1) * 40}
                cy={(cursor[1] + 1) * 40}
                r="2"
                fill="none"
                stroke="var(--text)"
                strokeWidth=".4"
              />
            </svg>
            <div className="choices tools">
              <button aria-pressed={!label} onClick={() => choose(0)}>
                ● Circle
              </button>
              <button aria-pressed={!!label} onClick={() => choose(1)}>
                ◆ Diamond
              </button>
              <button
                disabled={points.length <= 64}
                onClick={() => reset(points.slice(0, -1))}
                aria-label="Undo last point"
              >
                <Undo2 />
              </button>
            </div>
          </div>
          <div className="readings">
            <div className="choices">
              <button
                className="primary"
                onClick={() => {
                  if (done) reset(points);
                  play(!running);
                }}
              >
                {running ? <Pause /> : <Play />}
                {running
                  ? "Pause"
                  : done
                    ? "Train again"
                    : epoch
                      ? "Resume training"
                      : "Start training"}
              </button>
              <button
                aria-label="Reset dataset"
                title="Reset dataset"
                onClick={() => reset(dataset(pattern))}
              >
                <RotateCcw />
              </button>
            </div>
            <dl>
              {[
                ["Epoch", epoch + " / " + limit],
                ["Correct on training set", correct + " / " + points.length],
                ["Loss", loss.toFixed(4)],
              ].map(([name, v]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <svg
              viewBox="0 0 240 64"
              role="img"
              aria-label="Training loss by epoch"
            >
              <path d="M0 62H240" stroke="var(--border)" />
              <polyline
                points={history
                  .map((v, i) => i + "," + (60 - (56 * v) / max))
                  .join(" ")}
                fill="none"
                stroke="var(--one)"
                strokeWidth="2"
              />
            </svg>
            <p role="status">
              {done
                ? "Training complete."
                : running
                  ? "Learning from your points…"
                  : epoch
                    ? "Training paused."
                    : "Ready to train."}
            </p>
            <p>
              The curve shows where both shapes are equally likely.{" "}
              {points.length === 128
                ? "Undo a point or reset to add more."
                : "Pick a shape and tap the plot to add it. Editing resets the model."}
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
