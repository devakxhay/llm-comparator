"use client";

import { useState } from "react";
import { ChevronDown, Trophy } from "lucide-react";

export default function WinnerToggle({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-full max-w-3xl mx-auto">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/[0.08] transition-colors group"
      >
        <div className="flex items-center gap-2.5">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-semibold text-zinc-300">Top Performer</span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${open ? "max-h-[600px] opacity-100 mt-3" : "max-h-0 opacity-0"}`}>
        {children}
      </div>
    </div>
  );
}