import api from "./api";

export interface Todo {
  id: number;
  title: string;
  description: string;
  priority: "extreme" | "moderate" | "low";
  is_completed: boolean;
  position: number;
  todo_date: string;
}

export async function getTodos(token: string) {
  const res = await api.get("/api/todos/", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.results;
}

export async function createTodo(token: string, data: any) {
  const form = new FormData();
  Object.keys(data).forEach((key) => form.append(key, data[key]));

  const res = await api.post("/api/todos/", form, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
}

export async function updateTodo(token: string, id: number, data: any) {
  const form = new FormData();
  Object.keys(data).forEach((key) => form.append(key, data[key]));

  const res = await api.patch(`/api/todos/${id}/`, form, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
}

export async function deleteTodo(token: string, id: number) {
  return api.delete(`/api/todos/${id}/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
