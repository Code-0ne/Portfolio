import { useEffect, useRef } from "react";
import { graph } from "../lib/graph";
export function useKeyboardNav(id: string, open: (id: string) => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    const el = dialog.current!;
    el.scrollTop = 0;
    el.querySelector("button")?.focus({ preventScroll: true });
  }, [id]);
  function key(e: React.KeyboardEvent) {
    const el = dialog.current!,
      links = [...el.querySelectorAll<HTMLElement>("button,a")];
    const index = links.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Tab") {
      e.preventDefault();
      links[
        (index + (e.shiftKey ? -1 : 1) + links.length) % links.length
      ].focus();
    }
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const next = graph.neighbors.get(id)!.map((n) => graph.byId.get(n)!);
    const forward = e.key === "ArrowRight";
    if (forward || e.key === "ArrowLeft") {
      const n = next.find((n) =>
        forward
          ? n.layer > graph.byId.get(id)!.layer
          : n.layer < graph.byId.get(id)!.layer,
      );
      if (n) open(n.id);
    } else {
      const options = links.filter((l) => l.hasAttribute("data-related"));
      const pos = options.indexOf(document.activeElement as HTMLElement);
      if (options.length)
        options[
          pos < 0
            ? 0
            : (pos + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
              options.length
        ].focus();
    }
  }
  return { dialog, key };
}
