"use client";

import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";

interface SidebarProps {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
  onLogout?: () => void;
  isMobileOpen?: boolean;
  onCloseSidebar?: () => void;
}

export default function Sidebar({
  name = "User",
  email = "user@example.com",
  avatarUrl,
  onLogout,
  isMobileOpen = false,
  onCloseSidebar,
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (path: string) =>
    pathname === path
      ? "bg-gradient-to-r from-[#1F3B73] to-[#0D224A] text-white"
      : "text-slate-200";

  const handleLogoutClick = () => {
    if (onLogout) onLogout();
    if (onCloseSidebar) onCloseSidebar();
  };

  const handleNavClick = (path: string) => {
    router.push(path);
    if (onCloseSidebar) onCloseSidebar();
  };

  return (
    <aside
      className={`
        flex flex-col
        w-64 bg-[#0D224A] text-slate-100
        ${isMobileOpen ? "fixed inset-y-0 left-0 z-40" : "hidden"}
        md:static md:flex md:min-h-screen
      `}
    >
      <button
        className="md:hidden absolute top-3 right-3 h-8 w-8 rounded-full bg-slate-800/70 text-white flex items-center justify-center text-sm"
        onClick={onCloseSidebar}
      >
        ✕
      </button>

      {/* avatar + name */}
      <div className="flex flex-col items-center px-6 pt-10 pb-10">
        <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-sky-400 mb-4 bg-slate-800">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt="Profile"
              width={96}
              height={96}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-xs text-slate-300">
              No photo
            </div>
          )}
        </div>
        <p className="text-sm font-semibold truncate max-w-full">{name}</p>
        <p className="text-xs text-slate-300 truncate max-w-full">{email}</p>
      </div>

      {/* menu */}
      <nav className="space-y-1 text-sm">
        <button
          onClick={() => handleNavClick("/dashboard/todos")}
          className={`flex w-full items-center gap-3 rounded-md py-2 pl-6 pr-4 hover:bg-slate-800/80 ${isActive(
            "/dashboard/todos"
          )}`}
        >
          <span className="text-lg">☑️</span>
          <span>Todos</span>
        </button>

        <button
          onClick={() => handleNavClick("/dashboard/profile")}
          className={`flex w-full items-center gap-3 rounded-md py-2 pl-6 pr-4 shadow-sm ${isActive(
            "/dashboard/profile"
          )}`}
        >
          <span className="text-lg">👤</span>
          <span>Account Information</span>
        </button>
      </nav>

      {/* logout bottom */}
      <div className="mt-auto px-4 pb-6 pt-4">
        <button
          onClick={handleLogoutClick}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-200 hover:bg-slate-800/80"
        >
          <span className="text-lg">↩</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
