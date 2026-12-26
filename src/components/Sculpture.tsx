import { studies } from "../data/studies";
import { visit } from "../hooks/useTrail";
import { createRoute } from "../lib/route";
import "../route.css";
import { projectUnit, firstStop, projectPosition } from "../lib/sequence";
import { placeTargets } from "../lib/networkFlight";
import { Tour } from "./Tour";
import "../type/font.css";
import "../cinema.css";
import { createFlight } from "../lib/flight";
import { Fragment, useEffect, useRef, useState } from "react";
import { projects } from "../data/projects";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { sculpture } from "../lib/sculpture";
import { useReducedMotion } from "../hooks/useReducedMotion";
import type { Theme } from "../themes";

export function Sculpture({
  children,
  theme,
  open,
  covered,
}: {
  children: React.ReactNode;
  theme: Theme;
  open: (id: string) => void;
  covered: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  const [index, setIndex] = useState(-1);
  const [paused, pause] = useState(false);
  const reduced = useReducedMotion();
  const entered = useRef(false);
  const jump = useRef<(i: number) => void>(() => {});
  const project = projects[Math.max(0, index)];
  useEffect(() => {
    const canvas = ref.current!,
      figure = canvas.closest("figure")!,
      track = figure.parentElement!;
    const intro = track
      .closest(".stage")!
      .querySelector<HTMLCanvasElement>(".opening")!;
    const animateEntry =
      !entered.current && !reduced && !paused && scrollY < 50;
    let introOffset = 0,
      candidate = "",
      dwell = 0;
    const map = figure.querySelector<HTMLElement>(".orbitMap")!;
    const anchor = track.querySelector<HTMLElement>("#network")!;
    const mapStop = projects.length + 1.43;
    const end = mapStop + 3.06;
    const route = createRoute(figure, map, reduced);
    const scene = sculpture(canvas, theme === "Matrix-lite", theme === "Light");
    const screens = Array.from(
      figure.querySelectorAll<HTMLElement>(".junctionTarget"),
    );
    const pins = Array.from(
      figure.querySelectorAll<HTMLButtonElement>(".storyPin"),
    );
    const link = track
      .closest(".stage")!
      .querySelector<HTMLAnchorElement>(".mapLink")!;
    let frame = 0,
      last = 0,
      t = 0,
      visible = false,
      flying = false,
      unfold = 0,
      cursor = 0;
    const unit = () => projectUnit(figure.clientHeight);
    const top = () => parseFloat(getComputedStyle(figure).top);
    const easing = (v: number) => {
      const x = Math.max(0, Math.min(1, v));
      return x * x * (3 - 2 * x);
    };
    function draw() {
      const formation = animateEntry ? easing(t / 2.15) : 1;
      if (formation >= 1) entered.current = true;
      if (visible && !covered && !document.hidden) {
        const idx = Math.round(cursor);
        const id =
          unfold === 1 && Math.abs(cursor - idx) < 0.009
            ? projects[idx]?.id || ""
            : "";
        if (candidate !== id) {
          candidate = id;
          dwell = performance.now();
        }
        if (id && performance.now() - dwell > 850) visit(id);
      }
      if (visible && !flying && !document.hidden) route.draw(t);
      if (visible && !flying && !document.hidden && map.dataset.zoom !== "1")
        scene.draw(
          t,
          canvas,
          0,
          unfold,
          cursor,
          easing(Number(map.dataset.zoom || 0)),
          formation,
        );
      if (introOffset > 0 && visible && !flying) {
        const ctx = intro.getContext("2d")!;
        ctx.clearRect(0, 0, intro.width, intro.height);
        ctx.drawImage(canvas, 0, 0);
      }
    }
    let goal = 0,
      velocity = 0,
      progress = 0,
      initialized = false;
    function animate(now: number) {
      frame = 0;
      if (!visible || flying || document.hidden || covered) return;
      const dt = Math.min(0.065, Math.max(0.001, (now - last) / 1000));
      last = now;
      // Smooth the camera only. The browser still owns wheel and touch scrolling.
      if (progress !== goal) {
        // Exact critically damped response. A wheel tick changes the target, not the camera velocity.
        const error = progress - goal,
          rate = 12,
          decay = Math.exp(-rate * dt),
          impulse = velocity + rate * error;
        progress = goal + (error + impulse * dt) * decay;
        velocity = (velocity - impulse * rate * dt) * decay;
        if (reduced || Math.abs(goal - progress) < 0.0005) {
          velocity = 0;
          progress = goal;
        }
        updateScene(progress);
      }
      if (!paused && !reduced) {
        scene.turn(dt * 0.09, 0);
        t += dt;
      }
      draw();
      if (
        progress !== goal ||
        (!paused && !reduced && (map.dataset.zoom !== "1" || route.active()))
      )
        frame = requestAnimationFrame(animate);
    }
    function refresh() {
      if (!frame) frame = requestAnimationFrame(animate);
    }
    const flight = createFlight(
      canvas,
      scene,
      reduced,
      () => t,
      (value) => {
        flying = value;
        // Repaint the landing frame before the overlay becomes transparent.
        if (!value) {
          initialized = false;
          sync();
          draw();
        }
        refresh();
      },
    );
    const travel = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      flight.start();
    };
    const shortcuts = [
      link,
      ...document.querySelectorAll<HTMLAnchorElement>(
        'header a[href="#network"], .storyTop a[href="#network"]',
      ),
    ];
    shortcuts.forEach((a) => a.addEventListener("click", travel));
    jump.current = (i) => {
      const target =
        scrollY +
        track.getBoundingClientRect().top -
        top() +
        (i < 0 ? 0 : i + firstStop) * unit();
      window.scrollTo({
        top: target,
        behavior: reduced ? "instant" : "smooth",
      });
    };
    // Native scroll position is the playhead, including on touchscreens.
    function sync() {
      goal = Math.max(
        -1,
        Math.min(end, (top() - track.getBoundingClientRect().top) / unit()),
      );
      // Project the very same sphere over the intro until the sticky frame takes over.
      introOffset = reduced
        ? 0
        : Math.max(0, track.getBoundingClientRect().top);
      const pan = easing(
        introOffset / Math.max(1, track.offsetTop || innerHeight * 0.55),
      );
      intro.hidden = !introOffset;
      figure.classList.toggle("introView", introOffset > innerHeight * 0.14);
      intro.style.transform =
        "translateY(" +
        Math.min(innerHeight * 0.225, introOffset * 0.52) +
        "px)";
      intro.style.opacity = String(1 - 0.33 * pan);
      canvas.style.visibility = introOffset ? "hidden" : "";
      track.style.setProperty(
        "--cover",
        String(easing(1 + (goal * unit()) / 94)),
      );
      if (!initialized || !visible || reduced || flying) {
        velocity = 0;
        progress = goal;
        initialized = true;
        updateScene(progress);
        if (flying && goal <= 0.001) scene.draw(t, canvas, 0, 0, cursor);
      }
      refresh();
    }
    let previous = -2;
    function updateScene(progress: number) {
      unfold = reduced ? Number(progress > 0.55) : easing(progress / 0.76);
      // Brake at the last junction instead of flying through it.
      const exit = progress - (projects.length - 1 + firstStop);
      const brake = Math.max(0, exit - 0.17);
      const path = projectPosition(
        progress - brake + 0.149 * (1 - Math.exp(-brake / 0.149)),
        projects.length,
      );
      const zoom = reduced
        ? Number(exit > 0.52)
        : Math.min(1, Math.max(0, (exit - 0.22) / 0.98));
      const fade = easing(zoom / 0.28);
      route.update(progress - mapStop, zoom);
      figure.style.setProperty("--atlas", String(fade));
      figure.style.setProperty("--mapUI", String(easing((zoom - 0.85) / 0.14)));
      figure.classList.toggle("inMap", zoom > 0.24);
      figure.style.setProperty("--recede", String(easing(zoom / 0.92)));
      map.dataset.zoom = String(zoom);
      map.dataset.position = String(path);
      if (zoom || map.dataset.visible === "yes")
        map.dispatchEvent(new Event("pullback"));
      map.dataset.visible = zoom ? "yes" : "no";
      cursor = reduced ? Math.max(0, Math.round(path)) : path;
      placeTargets(screens, canvas.clientWidth, canvas.clientHeight, cursor);
      const active = unfold < 0.68 ? -1 : Math.max(-1, Math.round(cursor));
      if (previous !== active) {
        setIndex(active);
        previous = active;
      }
      // Lift the sphere into the first mobile viewport, then center it as the intro scrolls away.
      const lift =
        figure.clientWidth < 600 && !reduced
          ? Math.max(
              0,
              figure.clientHeight * 0.5 - figure.clientWidth * 0.44 - 82,
            )
          : 0;
      canvas.style.transform =
        "translateY(" + -lift * easing(-progress / 0.73) + "px)";
      figure.style.setProperty(
        "--departure",
        String(easing((cursor - projects.length + 0.94) / 0.3)),
      );
      figure.style.setProperty(
        "--reveal",
        String((1 - fade) * easing((cursor + 0.5) / 0.32)),
      );
      figure.style.setProperty("--fade", String(1 - easing(unfold * 2)));
      figure.style.setProperty(
        "--focus",
        String(
          1 - easing((Math.abs(cursor - Math.round(cursor)) - 0.06) / 0.24),
        ),
      );
      figure.style.setProperty(
        "--travel",
        String(Math.sin(Math.PI * cursor) ** 2),
      );
      figure.style.setProperty(
        "--progress",
        String((Math.max(0, cursor + 1) * unfold) / (projects.length + 0.37)),
      );
      const offset = cursor - Math.round(cursor);
      figure.classList.toggle(
        "between",
        !reduced &&
          ((unfold > 0.09 && unfold < 1) ||
            (unfold === 1 && Math.abs(offset) > 0.15) ||
            (zoom > 0 && zoom < 0.95)),
      );
      figure.style.setProperty("--turn", String(offset));
      figure.style.setProperty("--depth", String(Math.abs(offset)));
      figure.style.setProperty(
        "--accent",
        theme === "Matrix-lite"
          ? "var(--one)"
          : (studies[projects[Math.round(cursor)]?.id]?.[
              theme === "Light" ? "ink" : "color"
            ] ?? "var(--one)"),
      );
      pins.forEach((pin, i) =>
        pin.style.setProperty("--slot", String(i - (pins.length - 1) / 2)),
      );
    }
    function resize() {
      const ratio = Math.min(
        1.5,
        devicePixelRatio,
        Math.sqrt(1350000 / (canvas.clientWidth * canvas.clientHeight)),
      );
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      intro.width = canvas.width;
      intro.height = canvas.height;
      track.style.height = figure.clientHeight + unit() * end + "px";
      anchor.style.top = mapStop * unit() + "px";
      track
        .querySelectorAll<HTMLElement>(".routeAnchor")
        .forEach((a, i) => (a.style.top = (mapStop + 1 + i) * unit() + "px"));
      route.resize();
      sync();
      updateScene(progress);
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        refresh();
      },
      { rootMargin: "0px 0px 500px 0px" },
    );
    observer.observe(figure);
    const size = new ResizeObserver(resize);
    size.observe(figure);
    resize();
    // The browser can resolve a deep link before the scroll track has a height.
    const destination = Array.from(track.querySelectorAll<HTMLElement>(".projectAnchor"))
      .find(a => "#" + a.id === location.hash);
    if (destination && scrollY === 0) {
      destination.scrollIntoView({ behavior: "instant", block: "start" });
      initialized = false;
      sync();
    }
    map.addEventListener("show-network", sync);
    window.addEventListener("scroll", sync, { passive: true });
    document.addEventListener("visibilitychange", refresh);
    return () => {
      size.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      flight.dispose();
      shortcuts.forEach((a) => a.removeEventListener("click", travel));
      map.removeEventListener("show-network", sync);
      window.removeEventListener("scroll", sync);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [theme, paused, covered, reduced]);
  return (
    <div className="storyTrack" id="project-story">
      <span className="projectAnchor" id="projects" aria-hidden="true" />
      <span id="network" className="projectAnchor" aria-hidden="true" />
      {["about", "contact", "guestbook"].map((id) => (
        <span
          key={id}
          id={id}
          className="projectAnchor routeAnchor"
          aria-hidden="true"
        />
      ))}
      <figure
        className="sculpture"
        data-project={index < 0 ? "sphere" : project.id}
        aria-label="Portfolio journey"
        onKeyDown={(e) => {
          if (
            e.target instanceof HTMLElement &&
            e.target.closest("dialog,.orbitMap,.afterRoute,.routeLinks")
          )
            return;
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            jump.current(
              Math.min(
                projects.length - 1,
                Math.max(-1, index + (e.key === "ArrowLeft" ? -1 : 1)),
              ),
            );
          }
        }}
      >
        <canvas ref={ref} aria-hidden="true" />
        <div className="depthShade" aria-hidden="true" />

        <div className="storyTop">
          <a href="#top" aria-label="Back to introduction">
            ↑ Introduction
          </a>
          {!reduced && <Tour stop={covered} />}
          <a href="#network">
            Skip to skills <ArrowUpRight size={15} />
          </a>
        </div>
        <button
          className="unfold"
          aria-hidden={index >= 0}
          tabIndex={index < 0 ? 0 : -1}
          onClick={() => jump.current(0)}
        >
          Follow the signal <span>↓</span>
        </button>
        <div className="reveal" inert={index < 0}>
          {projects.map((p, i) => (
            <Fragment key={p.id}>
              <button
                className="junctionTarget"
                aria-hidden={index !== i}
                aria-label={"Open " + p.title + " case study"}
                aria-haspopup="dialog"
                tabIndex={index === i ? 0 : -1}
                onClick={() => open(p.id)}
              ></button>
              <button
                className="wovenShot"
                tabIndex={-1}
                aria-label={"View " + p.title + " screenshot and case study"}
                aria-haspopup="dialog"
                onClick={() => open(p.id)}
              >
                <img src={p.screenshot} alt="" draggable={false} />
              </button>
            </Fragment>
          ))}
          {projects.map((p, i) => (
            <button
              className="storyPin"
              key={p.id}
              aria-current={index === i ? "step" : undefined}
              aria-label={(index === i ? "Open " : "Go to ") + p.title}
              onClick={() => (index === i ? open(p.id) : jump.current(i))}
            >
              <i />
              {<span>{p.id === "admissions" ? "IEM Portal" : p.title}</span>}
            </button>
          ))}
          <div className="storyCopy" aria-live="polite">
            <small>{project.stack.slice(0, 3).join(" · ")}</small>
            <button onClick={() => open(project.id)}>{project.title}</button>
            <p>{project.tagline}</p>
            <button className="caseLink" onClick={() => open(project.id)}>
              Case study <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
        <figcaption>
          <button
            aria-label="Previous project"
            disabled={index < 0}
            onClick={() => jump.current(index - 1)}
          >
            <ChevronLeft />
          </button>

          <button
            aria-label="Next project"
            disabled={index === projects.length - 1}
            onClick={() => jump.current(index + 1)}
          >
            <ChevronRight />
          </button>
          {!reduced && (
            <button
              aria-label={
                paused ? "Play background motion" : "Pause background motion"
              }
              onClick={() => pause(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          )}
        </figcaption>
        {children}
        <dialog className="journey" aria-label="Neural map zoom">
          <canvas aria-hidden="true" />
          <div className="scrub">
            <span>Scroll or swipe to explore</span>
            <div>
              <button>Sphere</button>
              <input
                type="range"
                min="0"
                max="1000"
                aria-label="Zoom toward map"
              />
              <button>Open map</button>
            </div>
          </div>
        </dialog>
      </figure>
    </div>
  );
}
