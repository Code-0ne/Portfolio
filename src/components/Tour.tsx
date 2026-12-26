import { projectUnit, firstStop } from "../lib/sequence";
import { useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";

// Drive the same native playhead as wheel and touch. No input is captured.
export function Tour({ stop }: { stop: boolean }) {
  const [playing, setPlaying] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (stop) setPlaying(false);
  }, [stop]);
  useEffect(() => {
    if (!playing) return;
    const track = button.current!.closest<HTMLElement>(".storyTrack")!;
    const figure = track.querySelector("figure")!;
    const origin = () => scrollY + track.getBoundingClientRect().top;
    const unit = () => projectUnit(figure.clientHeight);
    const end = () => track.offsetHeight - figure.offsetHeight - 0.06 * unit();
    let distance = scrollY - origin();
    let frame = 0,
      last = performance.now();
    const cancel = () => setPlaying(false);
    const events = new AbortController();
    const opts = { passive: true, signal: events.signal };
    for (const type of ["wheel", "touchstart", "keydown", "pointerdown"])
      window.addEventListener(
        type,
        (e) => {
          if (
            type !== "wheel" &&
            e.target instanceof Node &&
            button.current?.contains(e.target) &&
            (!(e instanceof KeyboardEvent) || [" ", "Enter"].includes(e.key))
          )
            return;
          cancel();
        },
        opts,
      );
    window.addEventListener("resize", cancel, opts);
    document.addEventListener("visibilitychange", cancel, opts);
    function run(now: number) {
      const dt = Math.min(64, now - last);
      last = now;
      const next = distance / unit() - firstStop;
      const hold = next > -0.26 && Math.abs(next - Math.round(next)) < 0.245;
      distance += (dt * unit()) / (distance < 0 ? 1350 : hold ? 10500 : 3900);
      window.scrollTo({
        top: origin() + Math.min(distance, end()),
        behavior: "instant",
      });
      if (distance >= end()) cancel();
      else frame = requestAnimationFrame(run);
    }
    if (distance >= end() - 4) distance = 0;
    frame = requestAnimationFrame(run);
    return () => {
      events.abort();
      cancelAnimationFrame(frame);
    };
  }, [playing]);
  return (
    <button
      className="tour"
      ref={button}
      aria-pressed={playing}
      onClick={() => setPlaying(!playing)}
    >
      {playing ? <Pause size={15} /> : <Play size={15} />}
      {playing ? "Pause tour" : "Play tour"}
    </button>
  );
}
