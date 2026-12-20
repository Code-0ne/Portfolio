import { useState, useCallback, lazy, Suspense, useEffect } from "react";
import { MessagesSquare } from "lucide-react";
import { useTheme } from "./hooks/useTheme";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { useActiveNodes } from "./hooks/useActiveNodes";
import { NetworkCanvas } from "./components/NetworkCanvas";
import { TopBar } from "./components/TopBar";
import { Hero } from "./components/Hero";
import { ListView } from "./components/ListView";
import { DetailPanel } from "./components/DetailPanel";
import { QueryBar } from "./components/QueryBar";
import { profile } from "./data/profile";
const Chat = lazy(() => import("./components/ChatWidget"));
const Train = lazy(() => import("./components/TrainMode"));
export default function App() {
  const [list, toggle] = useState(false),
    [selected, open] = useState<string | null>(null),
    [query, set] = useState(""),
    [chat, show] = useState(false),
    [mode, train] = useState<"idle" | "running" | "done">("idle");
  const theme = useTheme(),
    reduced = useReducedMotion();
  const { active, projects, experiences } = useActiveNodes(query);
  useEffect(() => {
    function pause() {
      if (document.hidden) train("idle");
    }
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  const finish = useCallback(() => train("done"), []);
  useEffect(() => {
    if (mode !== "done") return;
    const id = setTimeout(() => train("idle"), 3000);
    return () => clearTimeout(id);
  }, [mode]);
  useEffect(() => {
    if (mode === "running" && reduced) finish();
  }, [mode, reduced, finish]);
  function closeChat() {
    show(false);
    requestAnimationFrame(() =>
      document.querySelector<HTMLButtonElement>(".ask")?.focus(),
    );
  }
  return (
    <div className="app" id="top" data-theme={theme.theme}>
      <TopBar
        {...theme}
        list={list}
        toggle={() => {
          toggle(!list);
          train("idle");
          window.scrollTo(0, 0);
        }}
        running={mode === "running"}
        train={() => train(mode === "running" || reduced ? "done" : "running")}
      />
      {list ? (
        <ListView />
      ) : (
        <main className="wrap">
          <div className="intro">
            <Hero />
            <QueryBar
              value={query}
              set={set}
              count={projects.length}
              experiences={experiences}
            />
          </div>
          <NetworkCanvas
            open={open}
            active={active}
            selected={selected}
            training={mode === "running"}
          />
        </main>
      )}
      <footer className="wrap">Last updated · {profile.updated}</footer>
      <Suspense fallback={null}>
        {mode === "running" && <Train finish={finish} />}
      </Suspense>
      {mode === "done" && (
        <div role="status" className="trainingBox">
          Model converged · Demo complete
        </div>
      )}
      {chat ? (
        <Suspense fallback={<span>Loading…</span>}>
          <Chat
            close={closeChat}
            open={(id) => {
              toggle(false);
              set("");
              show(false);
              open(id);
              requestAnimationFrame(() =>
                document
                  .querySelector('[data-node="' + id + '"]')
                  ?.scrollIntoView({ block: "center" }),
              );
            }}
          />
        </Suspense>
      ) : (
        <button
          aria-label="Ask my portfolio"
          className="ask"
          onClick={() => show(true)}
        >
          <MessagesSquare />
          <span>Ask my portfolio</span>
        </button>
      )}
      {selected && (
        <DetailPanel id={selected} open={open} close={() => open(null)} />
      )}
    </div>
  );
}
