import { useState } from "react";
import { Send } from "lucide-react";
import { profile } from "../data/profile";
import { notes } from "../data/guestbook";

export function Guestbook() {
  const [draft, setDraft] = useState(false);
  const [error, setError] = useState(false);
  return (
    <section
      className="guestbook chapter"
      id="guestbook"
      aria-labelledby="guestTitle"
    >
      <div>
        <div className="eyebrow">05 / Guestbook</div>
        <h2 id="guestTitle">
          Leave a note<span>.</span>
        </h2>
        <p>
          What caught your eye? I’d love to hear about a project you tried or an
          idea it sparked.
        </p>
        {notes.map(({ name, message }, i) => (
          <blockquote key={i}>
            {message}
            <footer>— {name}</footer>
          </blockquote>
        ))}
      </div>
      <form
        onChange={() => {
          setDraft(false);
          setError(false);
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const name = String(data.get("name")).trim();
          const message = String(data.get("message")).trim();
          if (!name || !message) {
            setError(true);
            return;
          }
          setDraft(true);
          const body =
            message +
            "\n\n— " +
            name +
            "\n\nYou may publish this note and display name in your guestbook.";
          window.location.href =
            profile.links.Email +
            "?subject=Portfolio%20guestbook&body=" +
            encodeURIComponent(body);
        }}
      >
        <label>
          Display name
          <input
            name="name"
            required
            maxLength={40}
            placeholder="Name or nickname"
          />
        </label>
        <label>
          Message
          <textarea
            name="message"
            rows={4}
            maxLength={300}
            required
            placeholder="Write a note…"
          />
        </label>
        <p>
          I review notes before posting. Only your display name and message may
          appear here.
        </p>
        <button type="submit">
          <Send size={17} />
          Open email draft
        </button>
        <div role="status">
          {error
            ? "Please enter a name and message."
            : draft
              ? "Send the draft in your email app. If it didn’t open, email your note to " +
                profile.links.Email.slice(7) +
                "."
              : ""}
        </div>
      </form>
    </section>
  );
}
