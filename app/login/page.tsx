"use client";

import { useState, FormEvent, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  useEffect(() => {
    if (typeof window === "undefined") return;

    const token =
      localStorage.getItem("accessToken") ||
      sessionStorage.getItem("accessToken");

    if (token) {
      router.replace("/dashboard/todos");
    }
  }, [router]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const inputBase =
    "w-full border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const form = new FormData();
      form.append("email", email.trim());
      form.append("password", password);

      const res = await api.post("/api/auth/login/", form);
      const { access, refresh } = res.data;

      if (remember) {
        localStorage.setItem("accessToken", access);
        localStorage.setItem("refreshToken", refresh);
      } else {
        sessionStorage.setItem("accessToken", access);
        sessionStorage.setItem("refreshToken", refresh);
      }

      router.replace("/dashboard/todos");
    } catch (err: unknown) {
      setError("Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="w-full max-w-7xl bg-white rounded-xl shadow-md flex overflow-hidden">
        <div className="hidden md:flex w-1/2 bg-[#E2ECF8] items-center justify-center p-8">
          <Image
            src="/login-illustration.png"
            alt="Login Illustration"
            width={400}
            height={400}
            className="max-w-full h-auto"
          />
        </div>

        {/* form */}
        <div className="w-full md:w-1/2 px-8 md:px-36 py-10 md:py-20">
          <h1 className="text-2xl font-semibold text-slate-900 text-center">
            Log in to your account
          </h1>
          <p className="text-sm text-slate-500 text-center mt-1 mb-8">
            Start managing your tasks efficiently
          </p>

          {error && (
            <p className="mb-4 text-sm text-red-600 text-center">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email
              </label>
              <input
                type="email"
                className={inputBase}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                className={inputBase}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            {/* Remember + forgot */}
            <div className="flex items-center justify-between text-xs text-slate-500">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-3 w-3"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="text-blue-600 hover:underline"
              >
                Forgot your password?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 rounded-md text-sm font-medium bg-[#5272FF] text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>

          <p className="mt-4 text-xs text-center text-slate-500">
            Don&apos;t have an account?{" "}
            <a href="/signup" className="text-blue-600 hover:underline">
              Register now
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
