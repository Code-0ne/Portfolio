import { useEffect, useRef } from "react";
import "./Cursor.css";

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cursor = ref.current!,
      ring = cursor.querySelector<HTMLElement>("i")!;
    const media = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)",
    );
    let x = 0,
      y = 0,
      rx = 0,
      ry = 0,
      frame = 0,
      active = false;
    const root = document.documentElement;
    function hide() {
      active = false;
      root.classList.remove("customPointer");
      cancelAnimationFrame(frame);
      frame = 0;
    }
    // Keep the click point exact. Only the outer ring trails behind it.
    function follow() {
      rx += (x - rx) * 0.26;
      ry += (y - ry) * 0.26;
      const done = Math.hypot(x - rx, y - ry) < 0.15;
      ring.style.transform =
        "translate3d(" +
        (done ? 0 : rx - x) +
        "px," +
        (done ? 0 : ry - y) +
        "px,0)";
      frame = done ? 0 : requestAnimationFrame(follow);
    }
    function move(event: PointerEvent) {
      if (
        !media.matches ||
        event.pointerType !== "mouse" ||
        !(event.target instanceof Element) ||
        document.querySelector("dialog[open]") ||
        event.target.closest(
          "input,textarea,select,[contenteditable],iframe,button:disabled",
        )
      ) {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      if (!active) {
        rx = x;
        ry = y;
        active = true;
        root.classList.add("customPointer");
      }
      cursor.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      const mode = event.target.closest(".junctionTarget,.wovenShot,.projectRow .print")
        ? "view"
        : event.target.closest("a,button,summary,[role=button],label")
          ? "link"
          : "plain";
      if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode;
      if (!frame) frame = requestAnimationFrame(follow);
    }
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    document.addEventListener("pointermove", move, options);
    document.addEventListener("pointerover", move, options);
    root.addEventListener("pointerleave", hide, options);
    window.addEventListener("blur", hide, options);
    media.addEventListener("change", hide, options);
    document.addEventListener("keydown", hide, options);
    return () => {
      events.abort();
      hide();
    };
  }, []);
  return (
    <div className="sitePointer" ref={ref} aria-hidden="true">
      <i />
      <em>View</em>
    </div>
  );
}
