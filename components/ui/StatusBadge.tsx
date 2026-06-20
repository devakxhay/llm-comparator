"use client";

interface StatusBadgeProps {
  status: "running" | "passed" | "failed" | "pending";
}

const BADGE_STYLES: Record<string, string> = {
  running:
    "bg-indigo-500/10 border-indigo-500/30 text-indigo-400 animate-pulse",
  passed: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
  failed: "bg-rose-500/15 border-rose-500/30 text-rose-400",
  pending: "bg-white/5 border-white/10 text-zinc-500",
};

const BADGE_LABELS: Record<string, string> = {
  running: "Running...",
  passed: "✓ Passed",
  failed: "✗ Failed",
  pending: "Pending",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full border shadow-inner ${BADGE_STYLES[status]}`}
    >
      {BADGE_LABELS[status]}
    </span>
  );
}
