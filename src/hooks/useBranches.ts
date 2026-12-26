import { useLayoutEffect, type RefObject } from "react";
import { graph } from "../lib/graph";
import { projects } from "../data/projects";
import { lastJunction } from "../lib/networkFlight";
import type { Point } from "../lib/layout";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const root = projects[projects.length - 1].id;

// Traverse links in both directions so the reveal radiates from the final project.
const arrivals = new Map([[root, 0]]);
const queue = [root];
for (const id of queue) {
  let rank = 0;
  for (const next of graph.neighbors.get(id)!) {
    if (arrivals.has(next)) continue;
    arrivals.set(next, arrivals.get(id)! + 1 + rank++ * 0.085);
    queue.push(next);
  }
}
const longest = Math.max(...arrivals.values());
const arrival = (id: string) =>
  id === root ? 0 : 0.14 + (0.72 * (arrivals.get(id) ?? longest)) / longest;

export function useBranches(
  ref: RefObject<HTMLDivElement | null>,
  points: Map<string, Point>,
) {
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box?.querySelector(".node")) return;
    const scene = box.closest<HTMLElement>(".orbitMap")!;
    const canvas = scene.parentElement!.querySelector("canvas")!;
    const origin = points.get(root)!;
    const nodes = graph.nodes.map((n) => ({
      el: box.querySelector<HTMLElement>('[data-node="' + n.id + '"]')!,
      when: arrival(n.id),
    }));
    const groups = box.querySelectorAll<SVGGElement>(":scope > svg > g");
    const edges = graph.edges.map(({ from, to }, i) => {
      const a = arrival(from),
        b = arrival(to);
      return {
        start: Math.min(a, b) + 0.06,
        end: Math.max(a, b) + 0.06,
        reverse: a > b,
        line: groups[i].children[0] as SVGPathElement,
        tip: groups[i].children[1] as SVGPathElement,
      };
    });
    let last = -1;
    const paint = () => {
      const z = Number(scene.dataset.zoom || 0);
      if (z === last) return;
      last = z;
      if (!z) {
        box.style.visibility = "hidden";
        return;
      }
      box.style.visibility = "visible";
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const node = lastJunction(w, h, Number(scene.dataset.position));
      const pull = ease(z);
      const scale = Math.exp((1 - pull) * Math.log(w < h ? 3.5 : 4.8));
      const dx = (w - box.clientWidth) / 2,
        dy = box.offsetTop + box.parentElement!.parentElement!.offsetTop;
      // The canvas lens and DOM nodes converge on identical normalized coordinates.
      canvas.dataset.mapX = String((origin.x + dx) / w);
      canvas.dataset.mapY = String((origin.y + dy) / h);
      const shiftX = (node.x - origin.x - dx) * (1 - pull);
      const shiftY = (node.y - origin.y - dy) * (1 - pull);
      box.style.transformOrigin = origin.x + "px " + origin.y + "px";
      box.style.transform =
        "translate(" + shiftX + "px," + shiftY + "px) scale(" + scale + ")";
      for (const { el, when } of nodes) {
        const age = (z - when) / 0.13;
        el.style.setProperty("--born", String(ease(age)));
        el.style.setProperty("--spark", String(ease(age * 2) * ease(2 - age)));
      }
      for (const { line, tip, start, end, reverse } of edges) {
        const t = clamp((z - start) / Math.max(0.075, end - start));
        line.style.strokeDasharray = "1";
        line.style.strokeDashoffset = String((reverse ? -1 : 1) * (1 - t));
        const len = Math.min(t, 0.15);
        tip.style.strokeDasharray = len + " 1";
        tip.style.strokeDashoffset = String(reverse ? t - 1 : len - t);
        tip.style.visibility = t > 0 && t < 1 ? "visible" : "hidden";
        const pulse = tip.nextElementSibling as SVGElement | null;
        if (pulse) pulse.style.visibility = t === 1 ? "visible" : "hidden";
      }
    };
    paint();
    scene.addEventListener("pullback", paint);
    return () => scene.removeEventListener("pullback", paint);
  }, [ref, points]);
}
