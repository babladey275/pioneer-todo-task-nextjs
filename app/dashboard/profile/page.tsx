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

  if (loading) {
    return <p className="text-sm text-slate-500">Loading profile...</p>;
  }

  return (
    <div className="bg-[#e8f3ff] shadow-sm border border-slate-100 px-10 py-8">
      <div className="bg-white rounded-3xl p-6">
        <h1 className="text-lg font-semibold text-slate-900 mb-6 underline decoration-sky-500 decoration-2 underline-offset-4">
        Account Information
      </h1>

      {/* Photo upload block */}
      <div className="border border-slate-200 rounded-2xl p-6 mb-8 flex items-center gap-6">
        <div className="h-24 w-24 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center relative">
          {imagePreview ? (
            <Image
              src={imagePreview}
              alt="Profile"
              width={96}
              height={96}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-xs text-slate-400">No photo</span>
          )}
          {/* small camera circle */}
          <div className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-sky-500 border-2 border-white flex items-center justify-center text-white text-xs">
            📷
          </div>
        </div>
        <div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-2.5 text-xs font-medium rounded-md bg-sky-600 text-white hover:bg-sky-700"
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
        <p className="mb-4 text-xs text-green-600">{message}</p>
      )}
      {error && (
        <p className="mb-4 text-xs text-red-600">{error}</p>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              First Name
            </label>
            <input
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Last Name
            </label>
            <input
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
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
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 text-slate-500 cursor-not-allowed"
            value={email}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Address
            </label>
            <input
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Contact Number
            </label>
            <input
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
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
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              value={birthday || ""}
              onChange={(e) => setBirthday(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-center gap-4 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="w-40 py-2 rounded-lg text-sm font-medium bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => {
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
            className="w-40 py-2 rounded-lg text-sm font-medium bg-slate-200 text-slate-700 hover:bg-slate-300"
          >
            Cancel
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}
