import { Search, X, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import type { Vertex } from "../lib/graph";
import type { Open } from "./Node";
export function QueryBar({
  value,
  set,
  results,
  open,
  count,
  experiences,
}: {
  value: string;
  set: (s: string) => void;
  results: Vertex[];
  open: Open;
  count: number;
  experiences: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const searching = !!value.trim();
  function clear() {
    set("");
    input.current?.focus();
  }
  return (
    <div
      className="query"
      role="search"
      onKeyDown={(e) => {
        if (e.key === "Escape") clear();
      }}
    >
      <label htmlFor="query">Search the network</label>
      <div className="searchField">
        <Search />
        <input
          ref={input}
          id="query"
          type="search"
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder="Try Python, React or a project name"
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              results.length &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              open(results[0].id);
            }
            if (e.key === "ArrowDown" && results.length) {
              e.preventDefault();
              document
                .querySelector<HTMLButtonElement>(".hits button")
                ?.focus();
            }
          }}
        />
        {value && (
          <button aria-label="Clear search" onClick={clear}>
            <X />
          </button>
        )}
      </div>
      <div className="quick">
        {["Machine Learning", "Web", "Backend", "TypeScript"].map((q) => (
          <button
            key={q}
            aria-pressed={value === q}
            onClick={() => set(value === q ? "" : q)}
          >
            {q}
          </button>
        ))}
      </div>
      <div role="status">
        {!searching
          ? "Select a node to see details and related work."
          : !results.length
            ? "No matches. Try Python, Next.js or Web."
            : count
              ? count +
                " project" +
                (count === 1 ? "" : "s") +
                " · " +
                experiences +
                " experience" +
                (experiences === 1 ? "" : "s")
              : results.length +
                " matching section" +
                (results.length === 1 ? "" : "s")}
      </div>
      {searching && (
        <div className="hits">
          {results.map((n) => (
            <button
              key={n.id}
              aria-haspopup="dialog"
              onClick={() => open(n.id)}
            >
              {n.title}
              <ArrowUpRight />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
