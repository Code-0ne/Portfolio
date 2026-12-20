import { Search, X } from "lucide-react";
export function QueryBar({
  value,
  set,
  count,
  experiences,
}: {
  value: string;
  set: (s: string) => void;
  count: number;
  experiences: number;
}) {
  return (
    <div className="query">
      <label>
        <Search />
        <input
          type="search"
          aria-label="Input query"
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder="Input query · Search skills or projects"
        />
        {value && (
          <button aria-label="Clear query" onClick={() => set("")}>
            <X />
          </button>
        )}
      </label>
      <div className="quick">
        {["Machine Learning", "Web", "Backend", "Hackathon"].map((q) => (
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
        {value
          ? "Activated: " +
            count +
            " project" +
            (count === 1 ? "" : "s") +
            ", " +
            experiences +
            " experience" +
            (experiences === 1 ? "" : "s")
          : "Select a node to explore its connections."}
      </div>
    </div>
  );
}
