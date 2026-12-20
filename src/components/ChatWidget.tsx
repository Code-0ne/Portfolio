import { useState, useRef, useEffect } from "react";
import { X, Send } from "lucide-react";
import { answerQuestion, suggestions } from "../lib/answerQuestion";
import { graph } from "../lib/graph";
export default function ChatWidget({
  close,
  open,
}: {
  close: () => void;
  open: (s: string) => void;
}) {
  const [value, set] = useState(""),
    [messages, update] = useState<{ q: string; text: string; ids: string[] }[]>(
      [],
    );
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);
  async function ask(q: string) {
    if (!q.trim()) return;
    set("");
    const result = await answerQuestion(q);
    update((prev) => [...prev, { q, ...result }]);
  }
  return (
    <section
      className="chat"
      aria-label="Ask my portfolio"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <div className="flex justify-between">
        <strong>Ask my portfolio</strong>
        <button onClick={close} aria-label="Close chat">
          <X />
        </button>
      </div>
      <small>Local keyword assistant · No AI service</small>
      <div className="log" ref={log} aria-live="polite">
        {!messages.length
          ? suggestions.map((q) => (
              <button key={q} onClick={() => ask(q)}>
                {q}
              </button>
            ))
          : messages.map((m, i) => (
              <div key={i}>
                <strong>{m.q}</strong>
                <p>{m.text}</p>
                <div className="tags">
                  {m.ids.map((id) => (
                    <button key={id} onClick={() => open(id)}>
                      {graph.byId.get(id)?.title} ↗
                    </button>
                  ))}
                </div>
              </div>
            ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(value);
        }}
      >
        <input
          autoFocus
          aria-label="Ask a question"
          value={value}
          placeholder="Ask a question…"
          onChange={(e) => set(e.target.value)}
        />
        <button aria-label="Send question">
          <Send />
        </button>
      </form>
    </section>
  );
}
