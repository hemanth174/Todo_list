import "./App.css";
import AIChat from "./AIChat";

import { useState, useEffect } from "react";
import { ListTodo, LoaderPinwheelIcon, LucideTrash2 } from "lucide-react";

const Time = () => {
  const [time, setTime] = useState(() => new Date());
  const timeParts = new Intl.DateTimeFormat([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(time);
  useEffect(() => {
    const intervalId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <time className="flex gap-2 font-bold text-[24px]">
      <span>TIME:</span>
      <span>
        {timeParts.map((part, index) =>
          part.type === "second" ? (
            <span
              key={`${part.type}-${index}`}
              className="inline-block h-9 overflow-hidden align-bottom"
            >
              <span key={part.value} className="inline-block h-9 leading-9 animate-second-roll">
                {part.value}
              </span>
            </span>
          ) : (
            <span key={`${part.type}-${index}`}>{part.value}</span>
          ),
        )}
      </span>
    </time>
  );
};
const DeleteAsk = ({
  onCancel,
  onConfirm,
  message = "Are you sure you want to delete this todo?",
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
    onClick={onCancel}
  >
    <div
      role="dialog"
      aria-modal="true"
      className="flex flex-col gap-4 rounded border border-[#C12127] bg-white text-black p-5"
      onClick={(event) => event.stopPropagation()}
    >
      <p>{message}</p>
      <div className="flex justify-end gap-2">
        <button className="border p-1 rounded" onClick={onCancel}>
          Cancel
        </button>
        <button className="border p-1 rounded" onClick={onConfirm}>
          Delete
        </button>
      </div>
    </div>
  </div>
);
function App() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [data, setData] = useState([]);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  const [error, setError] = useState("");
  const API_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api") + "/todos";
  const getTodos = async () => {
    const response = await fetch(API_URL);
    if (!response.ok)
      throw new Error(`Failed to load todos (${response.status})`);
    const todos = await response.json();
    setData(todos);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const title = input.trim();
    if (title === "") {
      setError("Please enter Required Field!");

      setTimeout(() => {
        setError("");
      }, 2500);

      return;
    }

    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (response.ok) {
      setInput("");
      getTodos();
    }
  };

  const deleteTodo = async (id) => {
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });

    if (response.ok) {
      setData((previousTodos) =>
        previousTodos.filter((todo) => todo.id !== id),
      );
    }
  };

  const updateTodo = async (id, completed) => {
    const todo = data.find((item) => item.id === id);
    if (!todo) return;

    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: todo.title, completed }),
    });

    if (response.ok) getTodos();
  };

  const deleteAllTodos = async () => {
    try {
      const response = await fetch(API_URL, { method: "DELETE" });

      if (!response.ok) {
        throw new Error(`Delete failed (${response.status})`);
      }

      setData([]);
    } catch (error) {
      console.error(error);
      setError("Could not delete todos. Check that the server is running.");
    }
  };
  useEffect(() => {
    const loadTodos = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Could not load todos");
        setData(await response.json());
      } catch (error) {
        setError("Could not load todos.");
      } finally {
        setLoading(false);
      }
    };

    loadTodos();
  }, []);

  return (
    <div className="main">
      <div className="fixed right-4 top-4">
        <Time />
      </div>
      <h1 className="font-extrabold text-[24px] p-[15px]">Todo List</h1>
      <form onSubmit={handleSubmit}>
        <div className="flex p-4 items-center gap-2">
          <div className="input">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Enter a todo"
              className="border rounded p-1"
            />
          </div>
          <div className="button">
            <button className="border p-1 rounded cursor-pointer" type="submit">
              Add Todo
            </button>
          </div>
        </div>
      </form>
      <p className="pl-5 text-[#C12127]">{error}</p>
      <ul className="flex flex-col gap-3 p-5">
        <div className="flex w-[30vw] justify-between">
          <span className="font-bold">List</span>
          <button
            className="border p-1 rounded cursor-pointer hover:bg-[#C12127]"
            type="button"
            onClick={() => setDeleteAllOpen(true)}
          >
            Delete All
          </button>
        </div>
        {loading ? (
          <LoaderPinwheelIcon className="flex justify-center items-center animate-spin" />
        ) : data.length > 0 ? (
          <div className="flex flex-col gap-2">
            {data.map((todo) => (
              <li
                key={todo.id}
                className="flex justify-between p-2 w-[30vw] items-center bg-black text-white rounded-lg"
              >
                <span className="max-w-[120px] truncate" title={todo.title}>
                  {todo.title}
                </span>
                <div>
                  <span>Completed - </span>
                  <select
                    value={todo.completed ? "completed" : "pending"}
                    onChange={(event) =>
                      updateTodo(todo.id, event.target.value === "completed")
                    }
                    className={
                      todo.completed
                        ? "rounded-md border border-green-300 bg-green-100 px-3 py-1 text-green-700"
                        : "rounded-md border border-yellow-300 bg-yellow-100 px-3 py-1 text-yellow-700"
                    }
                  >
                    <option
                      value="pending"
                      className="bg-yellow-100 text-yellow-700"
                    >
                      Pending
                    </option>

                    <option
                      value="completed"
                      className="bg-green-100 text-green-700"
                    >
                      Completed
                    </option>
                  </select>
                </div>
                <button type="button" onClick={() => setDeleteId(todo.id)}>
                  Delete
                </button>
              </li>
            ))}
            {deleteId !== null && (
              <DeleteAsk
                onCancel={() => setDeleteId(null)}
                onConfirm={async () => {
                  await deleteTodo(deleteId);
                  setDeleteId(null);
                }}
              />
            )}
            {deleteAllOpen && (
              <DeleteAsk
                message="Are you sure you want to delete all todos?"
                onCancel={() => setDeleteAllOpen(false)}
                onConfirm={async () => {
                  await deleteAllTodos();
                  setDeleteAllOpen(false);
                }}
              />
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center pt-20 w-[30vw] text-center">
            <ListTodo className="mb-2 h-10 w-10 font-extrabold" />
            <span>Nothing Here</span>
          </div>
        )}
      </ul>
      <AIChat onChange={getTodos} />
    </div>
  );
}

export default App;
