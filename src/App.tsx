import { About } from "./components/About";
import { Projects } from "./components/Projects";
import { useDetail } from "./hooks/useDetail";
import { useState, lazy, Suspense } from "react";
import { MessagesSquare } from "lucide-react";
import { useTheme } from "./hooks/useTheme";
import { useActiveNodes } from "./hooks/useActiveNodes";
import { NetworkCanvas } from "./components/NetworkCanvas";
import { TopBar } from "./components/TopBar";
import { Hero } from "./components/Hero";
import { ListView } from "./components/ListView";
import { DetailPanel } from "./components/DetailPanel";
import { QueryBar } from "./components/QueryBar";
const Chat = lazy(() => import("./components/ChatWidget"));
export default function App() {
  const [list, toggle] = useState(false),
    { selected, open, close } = useDetail(),
    [query, set] = useState(""),
    [chat, show] = useState(false);
  const theme = useTheme();
  const { active, projects, experiences, results } = useActiveNodes(query);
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
          show(false);
          history.replaceState(null, "", location.href.split("#")[0]);

          window.scrollTo(0, 0);
        }}
      />
      {list ? (
        <ListView />
      ) : (
        <main className="wrap home">
          <Hero covered={!!selected} theme={theme.theme} />
          <Projects open={open} />
          <section id="network" className="chapter explore">
            <div className="eyebrow">02 / Interactive network</div>
            <div className="exploreHead">
              <h2>Explore the map</h2>
              <QueryBar
                value={query}
                open={open}
                results={results}
                set={set}
                count={projects.length}
                experiences={experiences}
              />
            </div>
            <NetworkCanvas
              open={open}
              active={active}
              selected={selected}
            />{" "}
          </section>
          <About />
        </main>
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
      {selected && <DetailPanel id={selected} open={open} close={close} />}
    </div>
  );
}
