"use client";

import { CheckCircle, XCircle } from "lucide-react";

interface PassBarProps {
  pass: number;
  total: number;
}

export default function PassBar({ pass, total }: PassBarProps) {
  if (total === 0)
    return <span className="text-[11px] text-zinc-700">—</span>;

  const pct = (pass / total) * 100;
  const color = pct >= 80 ? "#6ee7b7" : pct >= 50 ? "#fcd34d" : "#fb7185";

  return (
    <div className="flex items-center gap-1.5">
      {pct >= 50 ? (
        <CheckCircle className="w-3 h-3 shrink-0" style={{ color }} />
      ) : (
        <XCircle className="w-3 h-3 shrink-0 text-rose-400" />
      )}
      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-[10px] font-mono text-zinc-400 w-8 text-right">
        {pass}/{total}
      </span>
    </div>
  );
}
