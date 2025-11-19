"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/lib/api";

type Errors = {
  first_name?: string;
  last_name?: string;
  email?: string;
  password?: string;
  confirm_password?: string;
  general?: string;
};

export default function SignupPage() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const newErrors: Errors = {};
    const nameRegex = /^[A-Za-z\s'-]+$/;

    // First name
    if (!firstName.trim()) {
      newErrors.first_name = "Please enter your first name.";
    } else if (!nameRegex.test(firstName.trim())) {
      newErrors.first_name = "Please enter a valid name format.";
    }

    // Last name
    if (!lastName.trim()) {
      newErrors.last_name = "Please enter your last name.";
    } else if (!nameRegex.test(lastName.trim())) {
      newErrors.last_name = "Please enter a valid name format.";
    }

    // Email
    if (!email.trim()) {
      newErrors.email = "Please enter your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email.";
    }

    // Password – 6 characters minimum
    if (!password || password.length < 6) {
      newErrors.password = "6 characters minimum.";
    }

    // Confirm password 
    if (confirmPassword && password !== confirmPassword) {
      newErrors.confirm_password = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setErrors({});

    try {
      const form = new FormData();
      form.append("first_name", firstName.trim());
      form.append("last_name", lastName.trim());
      form.append("email", email.trim());
      form.append("password", password);

      await api.post("/api/users/signup/", form);

      router.push("/login");
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        const data = err.response.data as { detail?: string };
        const fieldErrors: Errors = {};

        if (data.detail) {
          const msg = data.detail;
          if (msg.toLowerCase().includes("field: email")) {
            fieldErrors.email = "User with this email already exists.";
          } else {
            fieldErrors.general = msg;
          }
        } else {
          fieldErrors.general = "Sign up failed. Please check your info.";
        }

        setErrors(fieldErrors);
      } else {
        setErrors((prev) => ({
          ...prev,
          general: "Something went wrong. Please try again.",
        }));
      }
    } finally {
      setLoading(false);
    }
  }

  const inputBase =
    "w-full border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
  const errorText = "mt-1 text-xs text-red-500";

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="w-full max-w-7xl bg-white rounded-xl shadow-md flex overflow-hidden">
        <div className="hidden md:flex w-1/2 bg-[#E2ECF8] items-center justify-center p-8">
          <Image
            src="/signup-illustration.png"
            alt="Signup Illustration"
            width={400}
            height={400}
            className="max-w-full h-auto"
          />
        </div>

        {/* form */}
        <div className="w-full md:w-1/2 px-8 md:px-32 py-10">
          <h1 className="text-3xl font-semibold text-slate-900 text-center">
            Create your account
          </h1>
          <p className="text-sm text-slate-500 text-center mt-1 mb-8">
            Start managing your tasks efficiently
          </p>

          {errors.general && (
            <p className="mb-4 text-sm text-red-600 text-center">
              {errors.general}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* First & Last name row */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  First Name
                </label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={`${inputBase} ${
                    errors.first_name ? "border-red-500 focus:ring-red-500" : ""
                  }`}
                />
                {errors.first_name && (
                  <p className={errorText}>{errors.first_name}</p>
                )}
              </div>

              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Last Name
                </label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={`${inputBase} ${
                    errors.last_name ? "border-red-500 focus:ring-red-500" : ""
                  }`}
                />
                {errors.last_name && (
                  <p className={errorText}>{errors.last_name}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputBase} ${
                  errors.email ? "border-red-500 focus:ring-red-500" : ""
                }`}
              />
            {errors.email && <p className={errorText}>{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputBase} ${
                  errors.password ? "border-red-500 focus:ring-red-500" : ""
                }`}
              />
              {errors.password && (
                <p className={errorText}>{errors.password}</p>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`${inputBase} ${
                  errors.confirm_password
                    ? "border-red-500 focus:ring-red-500"
                    : ""
                }`}
              />
              {errors.confirm_password && (
                <p className={errorText}>{errors.confirm_password}</p>
              )}
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-3 rounded-md text-sm font-medium bg-[#5272FF] text-white hover:bg-[#2956d6] disabled:opacity-60"
            >
              {loading ? "Signing up..." : "Sign Up"}
            </button>
          </form>

          <p className="mt-4 text-xs text-center text-slate-500">
            Already have an account?{" "}
            <a href="/login" className="text-[#3366FF] hover:underline">
              Log in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
