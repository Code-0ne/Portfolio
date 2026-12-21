import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { sculpture } from "../lib/sculpture";
import { useReducedMotion } from "../hooks/useReducedMotion";
import type { Theme } from "../themes";
const names = ["Synapse", "Double helix", "Flux knot"];
export function Sculpture({
  theme,
  covered,
}: {
  theme: Theme;
  covered: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [index, set] = useState(0),
    [paused, pause] = useState(false);
  const reduced = useReducedMotion();
  const frozen = useRef(false),
    redraw = useRef(() => {});
  useEffect(() => {
    frozen.current = paused || covered;
    redraw.current();
  }, [paused, covered]);
  useEffect(() => {
    const canvas = ref.current!,
      scene = sculpture(
        canvas,
        index,
        theme === "Matrix-lite",
        theme === "Light",
      );
    let frame = 0,
      t = 0,
      last = 0,
      visible = false,
      drag: PointerEvent | null = null;
    function animate(now: number) {
      const dt = Math.min((now - last) / 1000, 0.06);
      if (dt >= 1 / 30) {
        if (!drag) scene.turn(dt * 0.105, 0);
        t += dt;
        scene.draw(t);
        last = now;
      }
      frame = requestAnimationFrame(animate);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      scene.draw(t);
      if (!frozen.current && !reduced) frame = requestAnimationFrame(animate);
    }
    redraw.current = refresh;
    const size = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      refresh();
    });
    size.observe(canvas);
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      refresh();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", refresh);
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag = e;
    };
    canvas.onlostpointercapture = () => (drag = null);
    canvas.onpointermove = (e) => {
      if (drag) {
        scene.turn(
          (e.clientX - drag.clientX) * 0.009,
          (e.clientY - drag.clientY) * 0.009,
        );
        drag = e;
        scene.draw(t);
      }
    };
    canvas.onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      scene.turn(
        e.key === "ArrowRight" ? 0.2 : e.key === "ArrowLeft" ? -0.2 : 0,
        e.key === "ArrowDown" ? 0.2 : e.key === "ArrowUp" ? -0.2 : 0,
      );
      scene.draw(t);
    };
    return () => {
      size.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [index, theme, reduced]);
  return (
    <figure className="sculpture">
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label={names[index] + ". Drag or use arrow keys to rotate."}
      />
      <figcaption>
        <button
          aria-label="Previous sculpture"
          onClick={() => set((index + 2) % 3)}
        >
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          0{index + 1} / {names[index]}
        </span>
        <button
          aria-label="Next sculpture"
          onClick={() => set((index + 1) % 3)}
        >
          <ArrowRight />
        </button>
        {!reduced && (
          <button
            aria-label={paused ? "Play rotation" : "Pause rotation"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
