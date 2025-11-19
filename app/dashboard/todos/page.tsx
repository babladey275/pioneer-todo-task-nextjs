"use client";

import {
  useEffect,
  useState,
  FormEvent,
  ChangeEvent,
  CSSProperties,
} from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove } from "@dnd-kit/sortable";

interface Todo {
  id: number;
  title: string;
  description: string;
  priority: "extreme" | "moderate" | "low";
  is_completed: boolean;
  position: number;
  todo_date: string;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("accessToken") || sessionStorage.getItem("accessToken")
  );
}

/* ---------- Sortable Card (single todo) ---------- */

function SortableTodoCard({
  todo,
  onEdit,
  onDelete,
  onToggleComplete,
}: {
  todo: Todo;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style: CSSProperties = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    transition,
    opacity: isDragging ? 0.7 : 1,
  };

  const priorityBadgeClasses =
    todo.priority === "extreme"
      ? "bg-red-100 text-red-600"
      : todo.priority === "moderate"
      ? "bg-green-100 text-green-600"
      : "bg-yellow-100 text-yellow-600";

  const cardBorderClasses =
    todo.priority === "extreme"
      ? "border-red-100"
      : todo.priority === "moderate"
      ? "border-green-100"
      : "border-yellow-100";

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-xl border ${cardBorderClasses} shadow-[0_4px_10px_rgba(15,23,42,0.08)] px-6 py-4 w-full sm:w-[320px] lg:w-[340px] flex flex-col gap-3`}
    >
      {/* Title + priority + drag handle */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{todo.title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${priorityBadgeClasses}`}
          >
            {todo.priority === "extreme"
              ? "Extreme"
              : todo.priority === "moderate"
              ? "Moderate"
              : "Low"}
          </span>
          <button
            {...listeners}
            {...attributes}
            className="text-slate-400 hover:text-slate-600 cursor-grab text-lg leading-none"
            title="Drag to reorder"
          >
            ⋮⋮
          </button>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-slate-600 mt-1 min-h-[40px]">
        {todo.description || "No description"}
      </p>

      {/* Footer: date + actions */}
      <div className="flex items-center justify-between mt-2 text-xs">
        <span className="text-[11px] text-slate-500">
          Due{" "}
          {todo.todo_date ? new Date(todo.todo_date).toLocaleDateString() : "—"}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={onEdit}
            className="h-7 w-7 rounded-md border border-slate-200 bg-blue-50 flex items-center justify-center text-[12px] text-blue-600 hover:bg-blue-50"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={onDelete}
            className="h-7 w-7 rounded-md border border-slate-200 bg-blue-50 flex items-center justify-center text-[12px] text-red-500 hover:bg-red-50"
            title="Delete"
          >
            🗑
          </button>
        </div>
      </div>

      {/* Completed toggle (simple link) */}
      {/* <button
        onClick={onToggleComplete}
        className="self-start mt-1 text-[11px] text-blue-600 hover:underline"
      >
        {todo.is_completed ? "Mark as incomplete" : "Mark as completed"}
      </button> */}
    </article>
  );
}

/* ---------- Page Component ---------- */

export default function TodosPage() {
  const router = useRouter();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  // modal + form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [title, setTitle] = useState("");
  const [todoDate, setTodoDate] = useState("");
  const [priority, setPriority] = useState<"extreme" | "moderate" | "low">(
    "moderate"
  );
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  // simple alert modal state
  const [alertModal, setAlertModal] = useState<{
    title: string;
    message: string;
  } | null>(null);

  // delete confirm modal
  const [confirmModal, setConfirmModal] = useState<Todo | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const showAlert = (message: string, title = "Error") => {
    setAlertModal({ title, message });
  };

  /* ---------- Load todos ---------- */

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    async function fetchTodos() {
      try {
        const res = await api.get("/api/todos/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const results: Todo[] = res.data.results || [];
        setTodos([...results].sort((a, b) => a.position - b.position));
      } catch {
        setError("Failed to load todos.");
      } finally {
        setLoading(false);
      }
    }

    fetchTodos();
  }, [router]);

  /* ---------- Helpers ---------- */

  function openCreateModal() {
    setEditingTodo(null);
    setTitle("");
    setTodoDate("");
    setPriority("moderate");
    setDescription("");
    setIsModalOpen(true);
  }

  function openEditModal(todo: Todo) {
    setEditingTodo(todo);
    setTitle(todo.title);
    setTodoDate(todo.todo_date || "");
    setPriority(todo.priority);
    setDescription(todo.description || "");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
  }

  /* ---------- Create / Update ---------- */

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    if (!title.trim()) {
      showAlert("Title is required.", "Validation Error");
      return;
    }

    setSaving(true);

    try {
      const form = new FormData();
      form.append("title", title.trim());
      form.append("description", description);
      form.append("priority", priority);
      if (todoDate) {
        form.append("todo_date", todoDate);
      }

      if (editingTodo) {
        const res = await api.patch<Todo>(
          `/api/todos/${editingTodo.id}/`,
          form,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setTodos((prev) =>
          prev.map((t) => (t.id === res.data.id ? res.data : t))
        );
      } else {
        const res = await api.post<Todo>("/api/todos/", form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTodos((prev) =>
          [...prev, res.data].sort((a, b) => a.position - b.position)
        );
      }

      closeModal();
    } catch {
      showAlert("Failed to save todo.", "Error");
    } finally {
      setSaving(false);
    }
  }

  /* ---------- Delete (open confirm modal) ---------- */

  function handleDeleteRequest(todo: Todo) {
    setConfirmModal(todo);
  }

  async function handleConfirmDelete(todo: Todo) {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      await api.delete(`/api/todos/${todo.id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTodos((prev) => prev.filter((t) => t.id !== todo.id));
    } catch {
      showAlert("Failed to delete todo.", "Error");
    } finally {
      setConfirmModal(null);
    }
  }

  /*  Toggle complete  */

  async function handleToggleComplete(todo: Todo) {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const form = new FormData();
      form.append("is_completed", (!todo.is_completed).toString());

      const res = await api.patch<Todo>(`/api/todos/${todo.id}/`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTodos((prev) =>
        prev.map((t) => (t.id === res.data.id ? res.data : t))
      );
    } catch {
      showAlert("Failed to update todo.", "Error");
    }
  }

  /* ---------- Drag & drop reorder ---------- */

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = todos.findIndex((t) => t.id === active.id);
    const newIndex = todos.findIndex((t) => t.id === over.id);

    const newOrder = arrayMove(todos, oldIndex, newIndex);
    setTodos(newOrder);

    const token = getToken();
    if (!token) return;

    try {
      await Promise.all(
        newOrder.map((todo, idx) => {
          const form = new FormData();
          form.append("position", String(idx + 1));
          return api.patch(`/api/todos/${todo.id}/`, form, {
            headers: { Authorization: `Bearer ${token}` },
          });
        })
      );
    } catch {
      console.error("Failed to update order");
    }
  }

  const filteredTodos = todos.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="bg-transparent">
        <div className="bg-[#e8f3ff] rounded-t-3xl px-6 pt-6 pb-4 border border-sky-100 border-b-0">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-slate-900 mb-3 underline decoration-blue-500 decoration-2 underline-offset-4">
              Todos
            </h1>

            <button
              onClick={openCreateModal}
              className="ml-2 px-4 py-2 rounded-md bg-[#4c6fff] text-white text-xs font-medium shadow-[0_4px_10px_rgba(76,111,255,0.5)] hover:bg-[#3b58d9]"
            >
              + New Task
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 flex items-center bg-white border border-slate-200 rounded-md shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
              <input
                type="text"
                placeholder="Search your task here..."
                className="w-full px-3 py-2 text-sm focus:outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {/* Search button */}
              <button className="h-8 w-8 rounded-sm bg-[#4c6fff] text-white text-xs flex items-center justify-center shadow-[0_2px_6px_rgba(76,111,255,0.6)]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"
                  />
                </svg>
              </button>
            </div>

            <button className="flex items-center gap-2 border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-600 bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
              <span>Sort by</span>
              <span>⇅</span>
            </button>
          </div>
        </div>

        {/* tasks area */}
        <section className="bg-[#e8f3ff] rounded-b-3xl px-6 pb-10 pt-4 border border-sky-100 border-t-0 min-h-[360px]">
          <p className="text-sm font-semibold text-slate-800 mb-4">
            Your Tasks
          </p>

          {loading ? (
            <p className="text-sm text-slate-500">Loading todos...</p>
          ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : filteredTodos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-56 text-slate-400 gap-2 bg-white/60 rounded-2xl border border-slate-200">
              <div className="text-5xl mb-2">📝</div>
              <span className="text-sm">No todos yet</span>
              <button
                onClick={openCreateModal}
                className="mt-2 px-3 py-1.5 rounded-md bg-[#4c6fff] text-white text-xs font-medium"
              >
                Create your first task
              </button>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={filteredTodos.map((t) => t.id)}>
                <div className="flex flex-wrap gap-5">
                  {filteredTodos.map((todo) => (
                    <SortableTodoCard
                      key={todo.id}
                      todo={todo}
                      onEdit={() => openEditModal(todo)}
                      onDelete={() => handleDeleteRequest(todo)}
                      onToggleComplete={() => handleToggleComplete(todo)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </section>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/35">
          <div className="w-full max-w-2xl rounded-2xl bg-white px-8 py-6 shadow-xl">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 underline decoration-blue-500 decoration-2 underline-offset-4">
                {editingTodo ? "Edit Task" : "Add New Task"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="text-xs font-semibold text-slate-700 underline underline-offset-2"
              >
                Go Back
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              {/* Title */}
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Title
                </label>
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              {/* Date */}
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={todoDate}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setTodoDate(e.target.value)
                    }
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400 text-xs">
                    📅
                  </span>
                </div>
              </div>

              {/* Priority */}
              <div>
                <p className="mb-1 text-xs font-medium text-slate-700">
                  Priority
                </p>
                <div className="flex flex-wrap gap-6 text-xs">
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    <input
                      type="radio"
                      name="priority"
                      className="h-3 w-3"
                      value="extreme"
                      checked={priority === "extreme"}
                      onChange={() => setPriority("extreme")}
                    />
                    <span>Extreme</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    <input
                      type="radio"
                      name="priority"
                      className="h-3 w-3"
                      value="moderate"
                      checked={priority === "moderate"}
                      onChange={() => setPriority("moderate")}
                    />
                    <span>Moderate</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-yellow-400" />
                    <input
                      type="radio"
                      name="priority"
                      className="h-3 w-3"
                      value="low"
                      checked={priority === "low"}
                      onChange={() => setPriority("low")}
                    />
                    <span>Low</span>
                  </label>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Task Description
                </label>
                <textarea
                  rows={5}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Start writing here....."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Footer buttons */}
              <div className="mt-4 flex items-center justify-between pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-[#4c6fff] px-6 py-2 text-xs font-medium text-white shadow-[0_3px_8px_rgba(76,111,255,0.6)] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Done"}
                </button>

                <button
                  type="button"
                  onClick={closeModal}
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-red-500 text-white text-sm shadow-[0_3px_8px_rgba(248,113,113,0.7)]"
                >
                  🗑
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* delete confirm modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-30 flex items-start justify-center pt-28 bg-black/30">
          <div className="w-full max-w-sm rounded-xl bg-white px-6 py-4 shadow-xl">
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              Delete Task?
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{confirmModal.title}</span>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-1.5 text-xs rounded-md border border-slate-300 text-slate-700 bg-white hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfirmDelete(confirmModal)}
                className="px-4 py-1.5 text-xs rounded-md bg-red-500 text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* simple alert modal */}
      {alertModal && (
        <div className="fixed inset-0 z-40 flex items-start justify-center pt-24 bg-black/25">
          <div className="w-full max-w-sm rounded-xl bg-white px-6 py-4 shadow-xl">
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              {alertModal.title}
            </h3>
            <p className="text-xs text-slate-600 mb-4">{alertModal.message}</p>
            <div className="flex justify-end">
              <button
                onClick={() => setAlertModal(null)}
                className="px-4 py-1.5 text-xs rounded-md bg-[#4c6fff] text-white hover:bg-[#3b58d9]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
