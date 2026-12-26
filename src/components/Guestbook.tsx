import { useEffect, useState } from "react";
import { Send, ShieldCheck } from "lucide-react";
import "./Guestbook.css";
import { profile } from "../data/profile";
import { notes } from "../data/guestbook";

export function Guestbook({ embedded = false }: { embedded?: boolean }) {
  const [mode, setMode] = useState<"checking" | "email" | "ready" | "sending">(
    location.protocol === "file:" ? "email" : "checking",
  );
  const [entries, setEntries] = useState<typeof notes>([]);
  const [status, setStatus] = useState("");
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (location.protocol === "file:") return;
    const controller = new AbortController();
    fetch("./api/guestbook", {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) throw Error();
        setEntries(data);
        setMode("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setMode("email");
      });
    return () => controller.abort();
  }, []);
  return (
    <section
      className="guestbook chapter"
      id={embedded ? undefined : "guestbook"}
      aria-labelledby="guestTitle"
    >
      <div>
        <span className="sectionSignal">Guestbook</span>
        <h2 id="guestTitle">
          Leave a note<span>.</span>
        </h2>
        <p>
          What caught your eye? I’d love to hear about a project you tried or an
          idea it sparked.
        </p>
        <div className="publicNotes">
          {[...entries, ...notes].map(({ name, message }, i) => (
            <blockquote key={i}>
              {message}
              <footer>— {name}</footer>
            </blockquote>
          ))}
        </div>
      </div>
      <form
        className="noteComposer"
        onReset={() => setCount(0)}
        onChange={() => setStatus("")}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          const name = String(data.get("name")).trim();
          const message = String(data.get("message")).trim();
          if (!name || !message)
            return setStatus("Please enter a name and message.");
          if (mode === "email") {
            window.location.href =
              profile.links.Email +
              "?subject=Portfolio%20guestbook&body=" +
              encodeURIComponent(
                message +
                  "\n\n— " +
                  name +
                  "\nYou may publish this note and display name.",
              );
            setStatus("Send the draft in your email app.");
            return;
          }
          if (mode !== "ready") return;
          setMode("sending");
          setStatus("");
          try {
            const r = await fetch("./api/guestbook", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name,
                message,
                website: data.get("website"),
              }),
              signal: AbortSignal.timeout(9000),
            });
            const result = await r.json();
            if (r.status !== 202 || !result.pending) {
              setStatus(result.error || "Could not save. Please retry.");
              return;
            }
            form.reset();
            setStatus("Thank you! Your note is saved for review.");
          } catch {
            setStatus("Could not confirm delivery. Your draft is still here.");
          } finally {
            setMode("ready");
          }
        }}
      >
        <input hidden name="website" tabIndex={-1} autoComplete="off" />
        <label>
          Display name
          <input
            name="name"
            readOnly={mode === "sending"}
            required
            maxLength={40}
            placeholder="Name or nickname"
          />
        </label>
        <label>
          <span className="noteLabel">
            Message <span aria-hidden="true">{count} / 300</span>
          </span>
          <textarea
            onChange={(e) => setCount(e.currentTarget.value.length)}
            aria-describedby="noteReview"
            name="message"
            rows={4}
            maxLength={300}
            readOnly={mode === "sending"}
            required
            placeholder="Write a note…"
          />
        </label>
        <p id="noteReview">
          <ShieldCheck size={17} aria-hidden="true" />I review each note before
          sharing your display name and message here.
        </p>
        <button
          type="submit"
          disabled={mode === "checking" || mode === "sending"}
        >
          {mode === "email"
            ? "Open email draft"
            : mode === "sending"
              ? "Saving…"
              : mode === "checking"
                ? "Connecting…"
                : "Send note"}
          <Send size={17} aria-hidden="true" />
        </button>
        <div role="status">{status}</div>
      </form>
    </section>
  );
}
