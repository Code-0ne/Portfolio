import { createServer } from "node:http";
import { once } from "node:events";
import { test } from "node:test";
import assert from "node:assert/strict";
import { guestbook, openBook } from "./guestbook.mjs";
test("guestbook validates notes, deduplicates and keeps pending notes private", async (t) => {
  const db = openBook(":memory:");
  const server = createServer(guestbook(db)).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
    db.close();
  });
  const url = "http://127.0.0.1:" + server.address().port + "/api/guestbook";
  const post = (message) =>
    fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message, name: "Reader", approved: true }),
    });
  const list = async () => (await fetch(url)).json();
  assert.equal((await post("   ")).status, 400);
  assert.equal((await post("x".repeat(301))).status, 400);
  assert.equal((await post("Hello")).status, 202);
  assert.equal((await post("Hello")).status, 202);
  assert.deepEqual(await list(), []);
  db.exec("UPDATE notes SET approved=1");
  assert.deepEqual(await list(), [{ id: 1, name: "Reader", message: "Hello" }]);
  db.exec("UPDATE notes SET approved=0");
  assert.deepEqual(await list(), []);
  for (let i = 0; i < 3; i++) await post("test" + i);
  assert.equal((await post("too many")).status, 429);
});
