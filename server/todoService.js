const db = require("./database");
const all = (sql, params = []) => new Promise((resolve, reject) =>
  db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows)));
const run = (sql, params = []) => new Promise((resolve, reject) =>
  db.run(sql, params, function (err) {
    if (err) reject(err);
    else resolve({ id: this.lastID, changes: this.changes });
  }));
function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}
function titleOf(value) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 300)
    fail("Title must contain 1–300 characters.");
  return value.trim();
}
function idOf(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) fail("Invalid todo ID.");
  return id;
}
async function list(status = "all") {
  if (!["all", "pending", "completed"].includes(status)) fail("Invalid status.");
  return all("SELECT id, title, completed FROM todos" +
    (status === "all" ? "" : " WHERE completed = ?") + " ORDER BY id",
    status === "all" ? [] : [status === "completed" ? 1 : 0]);
}
async function create(title, completed = false) {
  title = titleOf(title);
  if (typeof completed !== "boolean") fail("Invalid completed status.");
  const result = await run("INSERT INTO todos (title, completed) VALUES (?, ?)", [title, Number(completed)]);
  return { id: result.id, title, completed };
}
async function update(id, { title, completed }) {
  id = idOf(id);
  const fields = [], params = [];
  if (title !== undefined && title !== null) {
    fields.push("title = ?"); params.push(titleOf(title));
  }
  if (completed !== undefined && completed !== null) {
    if (typeof completed !== "boolean") fail("Invalid completed status.");
    fields.push("completed = ?"); params.push(Number(completed));
  }
  if (!fields.length) fail("No changes specified.");
  const result = await run("UPDATE todos SET " + fields.join(", ") + " WHERE id = ?", [...params, id]);
  if (!result.changes) fail("Todo not found.", 404);
  const [todo] = await all("SELECT id, title, completed FROM todos WHERE id = ?", [id]);
  if (!todo) fail("Todo not found.", 404);
  return todo;
}
async function remove(id) {
  id = idOf(id);
  const result = await run("DELETE FROM todos WHERE id = ?", [id]);
  if (!result.changes) fail("Todo not found.", 404);
  return result.changes;
}
const removeAll = () => run("DELETE FROM todos");
// Delete only the exact rows shown in the confirmation, and only if unchanged.
async function removeSnapshot(rows) {
  let count = 0;
  for (const row of rows) {
    const result = await run("DELETE FROM todos WHERE id = ? AND title = ? AND completed = ?",
      [row.id, row.title, row.completed]);
    count += result.changes;
  }
  return count;
}
module.exports = { list, create, update, remove, removeAll, removeSnapshot, fail };
