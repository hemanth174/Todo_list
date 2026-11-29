require("dotenv").config();
const express = require("express");
const cors = require("cors");
const todos = require("./todoService");
const ai = require("./ai");
const app = express();
const PORT = process.env.PORT || 3000;
const ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
app.use(cors({ origin: ORIGIN }));
app.use(express.json({ limit: "64kb" }));
// This is a local, single-user application. Reject browser writes from other origins.
app.use("/api", (req, res, next) => {
  if (req.headers.origin && req.headers.origin !== ORIGIN)
    return res.status(403).json({ error: "Origin not allowed." });
  next();
});
const route = fn => async (req, res, next) => {
  try { await fn(req, res); } catch (err) { next(err); }
};
app.get("/api/todos", route(async (req, res) => res.json(await todos.list())));
app.post("/api/todos", route(async (req, res) => {
  res.status(201).json(await todos.create(req.body.title, req.body.completed ?? false));
}));
app.put("/api/todos/:id", route(async (req, res) => {
  res.json(await todos.update(req.params.id, req.body));
}));
app.delete("/api/todos/:id", route(async (req, res) => {
  await todos.remove(req.params.id);
  res.json({ message: "Todo deleted successfully", id: Number(req.params.id) });
}));
app.delete("/api/todos", route(async (req, res) => {
  await todos.removeAll();
  res.status(204).send();
}));
app.post("/api/ai/chat", route(async (req, res) => res.json(await ai.chat(req.body))));
app.post("/api/ai/confirm", route(async (req, res) => res.json(await ai.confirm(req.body))));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (!err.status || err.status >= 500) console.error(err.message);
  res.status(err.status || 500).json({ error: err.status ? err.message : "Internal server error." });
});
app.listen(PORT, process.env.HOST || "127.0.0.1", () => {
  console.log("Server started at http://localhost:" + PORT);
});
