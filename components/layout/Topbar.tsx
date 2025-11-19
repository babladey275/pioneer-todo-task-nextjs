"use client";

interface TopbarProps {
  onToggleSidebar?: () => void;
}

export default function Topbar({ onToggleSidebar }: TopbarProps) {
  const now = new Date();
  const weekday = now.toLocaleDateString("en-US", { weekday: "long" });
  const dateStr = now.toLocaleDateString();

  return (
    <header className="h-20 flex items-center justify-between px-4 md:px-10 bg-white">
     
      <div className="flex items-center gap-3">
        <button
          className="md:hidden h-8 w-8 rounded-md bg-[#4c6fff] text-white flex flex-col items-center justify-center gap-0.5"
          onClick={onToggleSidebar}
        >
          <span className="w-4 h-0.5 rounded bg-white" />
          <span className="w-4 h-0.5 rounded bg-white" />
          <span className="w-4 h-0.5 rounded bg-white" />
        </button>

        {/* logo (same as before) */}
        <div className="flex items-center gap-3">
          <div className="grid grid-cols-3 grid-rows-3 gap-0.5">
            {Array.from({ length: 9 }).map((_, i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-[#4c6fff]"
              />
            ))}
          </div>
          <div className="leading-tight">
            <p className="text-xs tracking-[0.08em] text-slate-400">
              DREAMY
            </p>
            <p className="text-xs font-semibold text-slate-900">
              SOFTWARE
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-700">
        <button className="h-8 w-8 rounded-md bg-[#4c6fff] flex items-center justify-center shadow-[0_2px_6px_rgba(76,111,255,0.6)]">
          {/* bell icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0m6 0H9"
            />
          </svg>
        </button>

        <button className="h-8 w-8 rounded-md bg-[#4c6fff] flex items-center justify-center shadow-[0_2px_6px_rgba(76,111,255,0.6)]">
          {/* calendar icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <rect x="3" y="4" width="18" height="17" rx="2" />
            <path d="M8 2v4M16 2v4M3 9h18" />
          </svg>
        </button>

        <div className="flex flex-col justify-center font-semibold text-right">
          <span className="text-[11px]">{weekday}</span>
          <span className="text-[11px] text-slate-500">{dateStr}</span>
        </div>
      </div>
    </header>
  );
}
