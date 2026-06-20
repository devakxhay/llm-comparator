"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface DeltaBadgeProps {
  value: number;
  higherIsBetter: boolean;
}

export default function DeltaBadge({ value, higherIsBetter }: DeltaBadgeProps) {
  if (Math.abs(value) < 0.05)
    return <Minus className="w-3 h-3 text-zinc-600 inline" />;

  const good = (value > 0) === higherIsBetter;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[10px] font-bold ${
        good ? "text-emerald-400" : "text-rose-400"
      }`}
    >
      {value > 0 ? (
        <TrendingUp className="w-3 h-3" />
      ) : (
        <TrendingDown className="w-3 h-3" />
      )}
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}
