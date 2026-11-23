const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173"],
  }),
);

dotenv.config();

app.use(express.json());
const PORT = process.env.PORT;

let todos = [];
let nextId = 1;

app.get("/api/todos", (req, res) => {
  res.json(todos);
});

app.post("/api/todos", (req, res) => {
  const title = req.body;

  if (title === "") {
    return res.status(400).json({ error: "Todo title is required" });
  }

  const todo = { id: nextId++, title, completed: false };
 
  todos.push(todo);
  res.status(201).json(todo);
});


app.put("/api/todos/:id", (req, res) => {
  const id = Number(req.params.id);

  const todo = todos.find((item) => item.id === id);

  if (todo === undefined) {
    return res.status(404).json({ error: "Todo not found" });
  }

  if (req.body.title) {
    const title = req.body.title.trim();
    if (title === "") {
      return res.status(400).json({ error: "Todo title is required" });
    }
    todo.title = title;
  }

  if (Object.prototype.hasOwnProperty.call(req.body, "completed")) {
    if (typeof req.body.completed !== "boolean") {
      return res.status(400).json({ error: "Completed must be a boolean" });
    }
    todo.completed = req.body.completed;
  }

  res.json(todo);
});

app.delete("/api/todos/:id", (req, res) => {
  const id = Number(req.params.id);

  const todoIndex = todos.findIndex((todo) => todo.id === id);

  if (todoIndex === -1) {
    return res.status(404).json({ error: "Todo not found" });
  }

  todos.splice(todoIndex, 1);
  res.status(204).send();
});

app.delete("/api/todos", (req, res) => {
  if (todos.length >= 10) {
    todos.length = 0;
  }
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server Started Successfully http://localhost:${PORT}`);
});
