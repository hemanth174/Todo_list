const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const db = require("./database");
const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173"],
  }),
);

dotenv.config();

app.use(express.json());
const PORT = process.env.PORT;

app.get("/api/todos", (req, res) => {
  const getData = `
        SELECT * FROM todos
    `;

  db.all(getData, [], (err, rows) => {
    if (err) {
      return res.status(500).json({
        error: err.message,
      });
    }

    res.json(rows);
  });
});

app.post("/api/todos", (req, res) => {
  const { title, completed } = req.body;

  const addData = `
  INSERT INTO todos (title, completed) VALUES (?, ?)
  `;
  db.run(addData, [title, completed ? 1 : 0], (err, rows) => {
    if (err) {
      return res.status(500).json({
        error: err.message,
      });
    }
    res.status(201).json({
      id: this.lastID,
      title,
      completed: Boolean(completed),
    });
  });
});

app.put("/api/todos/:id", async (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;

  try {
    if (title === undefined || completed === undefined) {
      return res
        .status(400)
        .json({ error: "Title and completed status are required" });
    }

    const existingTodo = await db.get("SELECT id FROM todos WHERE id = ?", [
      id,
    ]);
    if (!existingTodo) {
      return res.status(404).json({ error: "Todo not found" });
    }
    await db.run("UPDATE todos SET title = ?, completed = ? WHERE id = ?", [
      title,
      completed,
      id,
    ]);
    return res.status(200).json({ id, title, completed });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/todos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const existingTodo = await db.get("SELECT id FROM todos WHERE id = ?", [
      id,
    ]);

    if (!existingTodo) {
      return res.status(404).json({ error: "Todo not found" });
    }
    await db.run("DELETE FROM todos WHERE id = ?", [id]);
    return res.status(200).json({ message: "Todo deleted successfully", id });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
});
app.delete("/api/todos", async (req, res) => {
  try {
    await db.run("DELETE FROM todos");
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not delete todos" });
  }
});

app.listen(PORT, () => {
  console.log(`Server Started Successfully http://localhost:${PORT}`);
});
