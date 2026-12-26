import { openBook } from "./guestbook.mjs";
const db = openBook();
const [action = "list", id] = process.argv.slice(2);
if (action === "list") {
  for (const row of db
    .prepare("SELECT id, name, message,approved FROM notes ORDER BY id DESC")
    .all())
    console.log(JSON.stringify(row));
} else if (["approve", "hide", "delete"].includes(action) && /^\d+$/.test(id)) {
  const result =
    action === "delete"
      ? db.prepare("DELETE FROM notes WHERE id=?").run(Number(id))
      : db
          .prepare("UPDATE notes SET approved=? WHERE id=?")
          .run(Number(action === "approve"), Number(id));
  console.log(result.changes ? "Updated note " + id : "No matching note.");
} else {
  console.error("Use list, approve ID, hide ID or delete ID");
  process.exitCode = 1;
}
db.close();
