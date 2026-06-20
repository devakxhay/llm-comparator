"use client";

import { motion, Variants } from "framer-motion";
import { Zap, Clock, HardDrive, FlaskConical, CheckCircle } from "lucide-react";
import { CATEGORY_WEIGHTS } from "@/lib/benchmark.ranking";
import MiniBar from "@/components/ui/MiniBar";
import DeltaBadge from "@/components/ui/DeltaBadge";
import PassBar from "@/components/ui/PassBar";

interface GroupedStats {
  name: string;
  tokensPerSec: number;
  ttft: number;
  memoryUsage: number;
  byCategory: Record<string, { pass: number; total: number }>;
  weightedPassRate: number;
  count: number;
  color: string;
  size?: number;
}

interface ComparisonMatrixProps {
  groups: GroupedStats[];
  allCategories: string[];
  maxes: { tokensPerSec: number; ttft: number; memoryUsage: number };
  deltas: {
    tokensPerSec: Record<string, number>;
    ttft: Record<string, number>;
    memoryUsage: Record<string, number>;
  };
  totalRuns: number;
  itemVariants: Variants;
}

const METRIC_COLUMNS = [
  { label: "Tokens/sec", unit: "t/s", icon: Zap, color: "#6ee7b7" },
  { label: "TTFT", unit: "s", icon: Clock, color: "#fcd34d" },
  { label: "Memory", unit: "MB", icon: HardDrive, color: "#93c5fd" },
] as const;

export default function ComparisonMatrix({
  groups,
  allCategories,
  maxes,
  deltas,
  totalRuns,
  itemVariants,
}: ComparisonMatrixProps) {
  return (
    <motion.div
      variants={itemVariants}
      className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Comparison Matrix
        </span>
        <span className="text-[11px] text-zinc-600 ml-auto">
          {totalRuns} runs · {groups.length} groups
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left px-6 py-3 text-zinc-500 font-medium text-xs uppercase tracking-wider">
                Group
              </th>
              <th className="px-4 py-3 text-zinc-500 font-medium text-xs uppercase tracking-wider text-center">
                Runs
              </th>
              {METRIC_COLUMNS.map((m) => (
                <th key={m.label} className="px-4 py-3 text-left min-w-[160px]">
                  <div className="flex items-center gap-1.5">
                    <m.icon className="w-3.5 h-3.5" style={{ color: m.color }} />
                    <span className="text-zinc-500 font-medium text-xs uppercase tracking-wider">
                      {m.label}
                    </span>
                    <span className="text-zinc-700 text-[10px]">({m.unit})</span>
                  </div>
                </th>
              ))}
              {allCategories.map((cat) => (
                <th key={cat} className="px-4 py-3 text-left min-w-[130px]">
                  <div className="flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-zinc-500 font-medium text-xs uppercase tracking-wider capitalize">
                      {cat}
                    </span>
                    {(CATEGORY_WEIGHTS[cat] ?? 1) > 1 && (
                      <span className="text-[9px] text-indigo-500 border border-indigo-500/20 rounded px-1">
                        ×{CATEGORY_WEIGHTS[cat]}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-left min-w-[140px]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-zinc-500 font-medium text-xs uppercase tracking-wider">
                    Weighted
                  </span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <motion.tr
                key={g.name}
                variants={itemVariants}
                className="border-b border-white/5 hover:bg-white/[0.04] transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: g.color }}
                    />
                    <span className="text-zinc-200 font-semibold text-sm">
                      {g.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 text-center">
                  <span className="text-xs font-mono text-zinc-500 bg-white/5 px-2 py-0.5 rounded-full">
                    {g.count}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <MiniBar value={g.tokensPerSec} max={maxes.tokensPerSec} color="#6ee7b7" />
                  <DeltaBadge value={deltas.tokensPerSec[g.name]} higherIsBetter={true} />
                </td>
                <td className="px-4 py-4">
                  <MiniBar value={g.ttft} max={maxes.ttft} color="#fcd34d" />
                  <DeltaBadge value={deltas.ttft[g.name]} higherIsBetter={false} />
                </td>
                <td className="px-4 py-4">
                  <MiniBar value={g.memoryUsage} max={maxes.memoryUsage} color="#93c5fd" />
                  <DeltaBadge value={deltas.memoryUsage[g.name]} higherIsBetter={false} />
                </td>
                {allCategories.map((cat) => {
                  const s = g.byCategory[cat];
                  return (
                    <td key={cat} className="px-4 py-4">
                      <PassBar pass={s?.pass ?? 0} total={s?.total ?? 0} />
                    </td>
                  );
                })}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1.5">
                    <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${g.weightedPassRate}%`,
                          background:
                            g.weightedPassRate >= 80
                              ? "#6ee7b7"
                              : g.weightedPassRate >= 50
                                ? "#fcd34d"
                                : "#fb7185",
                        }}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-zinc-300 w-9 text-right">
                      {g.weightedPassRate}%
                    </span>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3 border-t border-white/5 flex flex-wrap gap-4 items-center text-[11px]">
        <span className="text-zinc-600 font-medium">DELTA vs best:</span>
        <span className="inline-flex items-center gap-1 text-emerald-400">
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          closer to best
        </span>
        <span className="inline-flex items-center gap-1 text-rose-400">
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>
          further from best
        </span>
        <span className="ml-auto text-zinc-600">
          Weighted:{" "}
          {Object.entries(CATEGORY_WEIGHTS)
            .map(([cat, w]) => `${cat} ×${w.toFixed(1)}`)
            .join(" · ")}
        </span>
      </div>
    </motion.div>
  );
}
