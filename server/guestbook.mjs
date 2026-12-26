import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";

// Vite blocks .env.* from its file server. Keep the database out of public/ and dist/.
export function openBook(
  file = process.env.GUESTBOOK_DB || ".env.guestbook.sqlite",
) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS notes (
 id INTEGER PRIMARY KEY, name TEXT NOT NULL, message TEXT NOT NULL,
 approved INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL,
 UNIQUE(name,message));
 CREATE TABLE IF NOT EXISTS limits (visitor TEXT, created INTEGER);`);
  return db;
}
export function guestbook(db) {
  return async (req, res, next) => {
    if (req.url?.split("?")[0] !== "/api/guestbook") return next();
    function send(status, body) {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(body));
    }
    try {
      if (req.method === "GET")
        return send(
          200,
          db
            .prepare(
              "SELECT id,name,message FROM notes WHERE approved=1 ORDER BY id DESC LIMIT 30",
            )
            .all(),
        );
      if (req.method !== "POST")
        return send(405, { error: "Method not allowed" });
      if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || ""))
        return send(415, { error: "Expected JSON" });
      if (req.headers["sec-fetch-site"] === "cross-site")
        return send(403, { error: "Cross-site request" });
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) return send(413, { error: "Note too long." });
      }
      let input;
      try {
        input = JSON.parse(body);
      } catch {
        return send(400, { error: "Invalid note." });
      }
      const name = typeof input?.name === "string" ? input.name.trim() : "";
      const message =
        typeof input?.message === "string" ? input.message.trim() : "";
      if (
        !name ||
        !message ||
        name.length > 40 ||
        message.length > 300 ||
        /[\x00-\x1f]/.test(name) ||
        input?.website
      )
        return send(400, {
          error: "Enter a name and a message of up to 300 characters.",
        });
      const now = Date.now();
      const visitor = createHash("sha256")
        .update(req.socket.remoteAddress || "local")
        .digest("hex");
      db.prepare("DELETE FROM limits WHERE created < ?").run(now - 60000);
      if (
        db
          .prepare("SELECT count(*) AS n FROM limits WHERE visitor=?")
          .get(visitor).n >= 5
      )
        return send(429, {
          error: "Please wait a minute before submitting again.",
        });
      db.prepare("INSERT INTO limits VALUES (?,?)").run(visitor, now);
      db.prepare(
        "INSERT INTO notes(name,message,created) VALUES(?,?,?) ON CONFLICT(name,message) DO NOTHING",
      ).run(name, message, now);
      send(202, { pending: true });
    } catch {
      send(503, { error: "Could not save your note. Please try again." });
    }
  };
}
export function guestbookPlugin() {
  const install = (server) => {
    const db = openBook();
    server.middlewares.use(guestbook(db));
    server.httpServer?.once("close", () => db.close());
  };
  return {
    name: "portfolio-guestbook",
    configureServer: install,
    configurePreviewServer: install,
  };
}
