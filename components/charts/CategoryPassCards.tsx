"use client";

import { motion, Variants } from "framer-motion";
import { FlaskConical } from "lucide-react";
import { CATEGORY_WEIGHTS } from "@/lib/benchmark.ranking";
import PassBar from "@/components/ui/PassBar";

interface GroupedStats {
  name: string;
  byCategory: Record<string, { pass: number; total: number }>;
  weightedPassRate: number;
  count: number;
  color: string;
}

interface CategoryPassCardsProps {
  groups: GroupedStats[];
  allCategories: string[];
  itemVariants: Variants;
}

export default function CategoryPassCards({
  groups,
  allCategories,
  itemVariants,
}: CategoryPassCardsProps) {
  if (allCategories.length === 0) return null;

  return (
    <motion.div
      variants={itemVariants}
      className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <FlaskConical className="w-4 h-4 text-indigo-400" />
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Test Pass Rates by Category
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {groups.map((g) => (
          <div
            key={g.name}
            className="rounded-2xl bg-white/5 border border-white/[0.07] p-4 space-y-3"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: g.color }}
              />
              <span className="text-sm font-semibold text-zinc-200 truncate">
                {g.name}
              </span>
              <span className="text-[10px] text-zinc-600 ml-auto shrink-0">
                {g.count} runs
              </span>
            </div>

            {allCategories.map((cat) => {
              const s = g.byCategory[cat];
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-zinc-500 capitalize">
                      {cat}
                    </span>
                    {(CATEGORY_WEIGHTS[cat] ?? 1) > 1 && (
                      <span className="text-[9px] text-indigo-500 border border-indigo-500/30 rounded px-1">
                        ×{CATEGORY_WEIGHTS[cat]}
                      </span>
                    )}
                  </div>
                  <PassBar pass={s?.pass ?? 0} total={s?.total ?? 0} />
                </div>
              );
            })}

            <div className="pt-2 border-t border-white/[0.06] space-y-1">
              <span className="text-[11px] text-zinc-500">Weighted overall</span>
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
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
