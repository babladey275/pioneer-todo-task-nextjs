import api from "./api";

export async function login(email: string, password: string) {
  const form = new FormData();
  form.append("email", email);
  form.append("password", password);

  const res = await api.post("/api/auth/login/", form);
  return res.data;
}

export async function signup(data: {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}) {
  const form = new FormData();
  form.append("first_name", data.first_name);
  form.append("last_name", data.last_name);
  form.append("email", data.email);
  form.append("password", data.password);

  const res = await api.post("/api/users/signup/", form);
  return res.data;
}
