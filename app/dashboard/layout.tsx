"use client";

import { ReactNode, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { useProfile } from "@/hooks/useProfile";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { profile, loading } = useProfile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("refreshToken");
    }
    window.location.href = "/login";
  };

  const fullName = profile
    ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim()
    : "User";

  return (
    <div className="min-h-screen bg-white">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="flex w-full max-w-7xl mx-auto bg-white">
        <Sidebar
          name={fullName}
          email={profile?.email || ""}
          avatarUrl={profile?.profile_image || null}
          onLogout={handleLogout}
          isMobileOpen={isSidebarOpen}
          onCloseSidebar={() => setIsSidebarOpen(false)} // 🔹
        />
        <div className="flex-1 flex flex-col">
          <Topbar
            onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          />
          <div className="flex-1 bg-sky-50/80">
            {loading ? <p>Loading...</p> : children}
          </div>
        </div>
      </div>
    </div>
  );
}
