import "./App.css";

import { useState, useEffect } from "react";

import { ListTodo, LoaderPinwheelIcon } from "lucide-react";

function App() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  const [data, setData] = useState([]);

  const [error, setError] = useState("");
  const API_URL = "http://localhost:3000/api/todos";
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
            className="border p-1 rounded cursor-pointer"
            type="button"
            onClick={deleteAllTodos}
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
                <button
                  className="bg-[#307E9F] p-1 rounded transition-all duration-300 font-bold hover:bg-[#C12127]"
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center pt-20 w-[30vw] text-center">
            <ListTodo className="mb-2 h-10 w-10 font-extrabold" />
            <span>Nothing Here</span>
          </div>
        )}
      </ul>
    </div>
  );
}

export default App;
