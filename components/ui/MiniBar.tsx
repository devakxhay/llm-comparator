"use client";

interface MiniBarProps {
  value: number;
  max: number;
  color: string;
}

export default function MiniBar({ value, max, color }: MiniBarProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${Math.min((value / (max || 1)) * 100, 100)}%`,
            background: color,
          }}
        />
      </div>
      <span className="text-[11px] font-mono text-zinc-200 w-16 text-right">
        {value}
      </span>
    </div>
  );
}
