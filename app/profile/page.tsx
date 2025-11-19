"use client";

import { useEffect, useRef, useState, FormEvent, ChangeEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

interface Profile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  address: string;
  contact_number: string;
  birthday: string | null;
  profile_image: string | null;
  bio?: string;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("accessToken")
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [birthday, setBirthday] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load profile on mount
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    async function fetchProfile() {
      try {
        const res = await api.get<Profile>("/api/users/me/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data;
        setProfile(data);
        setFirstName(data.first_name || "");
        setLastName(data.last_name || "");
        setEmail(data.email || "");
        setAddress(data.address || "");
        setContactNumber(data.contact_number || "");
        setBirthday(data.birthday || "");
        setImagePreview(data.profile_image || null);
      } catch (err) {
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [router]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    setError(null);
    setMessage(null);
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("first_name", firstName);
      formData.append("last_name", lastName);
      formData.append("address", address);
      formData.append("contact_number", contactNumber);
      formData.append("birthday", birthday);

      if (imageFile) {
        formData.append("profile_image", imageFile);
      }

      const res = await api.patch<Profile>("/api/users/me/", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setProfile(res.data);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError("Failed to save changes.");
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("refreshToken");
    }
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-sm text-slate-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col py-8">
        <div className="flex flex-col items-center px-6 mb-10">
          <div className="h-20 w-20 rounded-full overflow-hidden bg-slate-700 mb-3">
            {imagePreview ? (
              <Image
                src={imagePreview}
                alt="Profile"
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs text-slate-300">
                No photo
              </div>
            )}
          </div>
          <p className="text-sm font-semibold">
            {firstName || lastName
              ? `${firstName} ${lastName}`.trim()
              : "User"}
          </p>
          <p className="text-xs text-slate-300">{email}</p>
        </div>

        <nav className="flex-1 px-4 space-y-1 text-sm">
          <button
            onClick={() => router.push("/todos")}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 hover:bg-slate-800 text-slate-200"
          >
            <span>🏠</span>
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => router.push("/todos")}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 hover:bg-slate-800 text-slate-200"
          >
            <span>✅</span>
            <span>Todos</span>
          </button>
          <button
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 bg-slate-800 text-white"
          >
            <span>👤</span>
            <span>Account Information</span>
          </button>
        </nav>

        <div className="px-4 mt-6">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-red-200 hover:bg-slate-800"
          >
            <span>↩</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">
        <header className="flex items-center justify-between mb-8">
          <div className="font-semibold text-lg text-slate-800">
            Account Information
          </div>
          {/* Simple date display */}
          <div className="text-xs text-slate-500">
            {new Date().toLocaleDateString()}
          </div>
        </header>

        <section className="bg-white rounded-2xl shadow-sm p-8">
          {/* Photo upload block */}
          <div className="border rounded-xl p-6 mb-6 flex items-center gap-6">
            <div className="h-20 w-20 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center">
              {imagePreview ? (
                <Image
                  src={imagePreview}
                  alt="Profile"
                  width={80}
                  height={80}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs text-slate-400">No photo</span>
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-sm font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Upload New Photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {/* Messages */}
          {message && (
            <p className="mb-4 text-sm text-green-600">{message}</p>
          )}
          {error && (
            <p className="mb-4 text-sm text-red-600">{error}</p>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="border rounded-2xl p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  First Name
                </label>
                <input
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Last Name
                </label>
                <input
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Email
              </label>
              <input
                disabled
                className="w-full border rounded-md px-3 py-2 text-sm bg-slate-50 text-slate-500 cursor-not-allowed"
                value={email}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Address
                </label>
                <input
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Contact Number
                </label>
                <input
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Birthday
                </label>
                <input
                  type="date"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={birthday || ""}
                  onChange={(e) => setBirthday(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => {
                  // reset to last loaded profile
                  if (!profile) return;
                  setFirstName(profile.first_name || "");
                  setLastName(profile.last_name || "");
                  setAddress(profile.address || "");
                  setContactNumber(profile.contact_number || "");
                  setBirthday(profile.birthday || "");
                  setImagePreview(profile.profile_image || null);
                  setImageFile(null);
                  setMessage(null);
                  setError(null);
                }}
                className="px-6 py-2 rounded-md text-sm font-medium bg-slate-200 text-slate-700 hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
