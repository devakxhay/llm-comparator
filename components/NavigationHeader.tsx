"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, FlaskConical, Settings, Zap } from "lucide-react";

export default function NavigationHeader() {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Dashboard",
      href: "/",
      icon: Activity,
      isActive: pathname === "/",
      color: "text-emerald-400",
      bgHover: "hover:bg-emerald-500/5",
      borderActive: "border-emerald-500/30 shadow-emerald-500/10",
      textActive: "text-emerald-400 font-semibold",
    },
    {
      label: "Manual Test Suite",
      href: "/test-suite",
      icon: FlaskConical,
      isActive: pathname === "/test-suite",
      color: "text-violet-400",
      bgHover: "hover:bg-violet-500/5",
      borderActive: "border-violet-500/30 shadow-violet-500/10",
      textActive: "text-violet-400 font-semibold",
    },
    {
      label: "Admin Panel",
      href: "/admin",
      icon: Settings,
      isActive: pathname === "/admin",
      color: "text-amber-400",
      bgHover: "hover:bg-amber-500/5",
      borderActive: "border-amber-500/30 shadow-amber-500/10",
      textActive: "text-amber-400 font-semibold",
    },
  ];

  return (
    <header className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-white/5 relative z-50 px-4 mt-4">
      {/* Brand logo / banner */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/30">
          <Zap className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            LLM Comparator
          </h1>
          <p className="text-[11px] text-zinc-500 tracking-wider uppercase font-medium">
            Advanced Benchmarking & Evaluation
          </p>
        </div>
      </div>

      {/* Glassmorphic Nav Tabs */}
      <nav className="flex items-center p-1 bg-white/[0.02] border border-white/5 backdrop-blur-md rounded-2xl w-fit">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm transition-all duration-300 ${item.bgHover} ${item.isActive
                ? `bg-white/[0.04] border ${item.borderActive} ${item.textActive} shadow-lg`
                : "text-zinc-400 border border-transparent hover:text-zinc-200"
                }`}
            >
              <Icon className={`w-4 h-4 ${item.isActive ? item.color : "text-zinc-500"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
