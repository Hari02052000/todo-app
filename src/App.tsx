import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

interface Task {
  id: number;
  title: string;
  completed: boolean;
}

export default function App() {
  const STORAGE_KEY = "tasks_v1";
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [editingId, setEditingId] = useState<number | null>(null);

  // Load tasks from localStorage on first render
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setTasks(JSON.parse(stored));
    }
  }, []);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!title.trim()) {
      toast.error("Task title cannot be empty ❌");
      return;
    }
    setTasks([...tasks, { id: Date.now(), title, completed: false }]);
    setTitle("");
    toast.success("Task added successfully ✅");
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id));
    toast.success("Task deleted 🗑️");
  };

  const toggleComplete = (id: number) => {
    setTasks(tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
    toast.success("Task status updated ✅");
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
  };

  const updateTask = () => {
    if (editingId === null) return;
    setTasks(tasks.map(task => task.id === editingId ? { ...task, title } : task));
    setEditingId(null);
    setTitle("");
    toast.success("Task updated ✏️");
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <Toaster position="top-right" />
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-center mb-4">Task Manager</h1>

        <div className="flex gap-2 mb-4">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Enter task"
            className="flex-1 border rounded-lg px-3 py-2"
          />
          <button
            onClick={editingId ? updateTask : addTask}
            className="bg-blue-500 text-white px-4 rounded-lg"
          >
            {editingId ? "Update" : "Add"}
          </button>
        </div>

        <div className="flex justify-between mb-4">
          {['all','active','completed'].map(type => (
            <button
              key={type}
              onClick={() => setFilter(type as any)}
              className={`px-3 py-1 rounded-lg text-sm ${filter === type ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
            >
              {type}
            </button>
          ))}
        </div>

        <ul className="space-y-2">
          {filteredTasks.map(task => (
            <li key={task.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleComplete(task.id)}
                  className={`w-5 h-5 flex items-center justify-center border rounded-full ${task.completed ? 'bg-green-500 border-green-500' : 'border-gray-400'}`}
                >
                  {task.completed && (
                    <span className="text-white text-xs">✓</span>
                  )}
                </button>
                <span className={task.completed ? 'line-through text-gray-400' : 'text-gray-800'}>
                  {task.title}
                </span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(task)} className="text-blue-500 text-sm">Edit</button>
                <button onClick={() => deleteTask(task.id)} className="text-red-500 text-sm">Delete</button>
              </div>
            </li>
          ))}
        </ul>

        {filteredTasks.length === 0 && (
          <p className="text-center text-gray-400 mt-4">No tasks found</p>
        )}
      </div>
    </div>
  );
}
