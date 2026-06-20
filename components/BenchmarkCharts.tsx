"use client";

import { useMemo, useState, useEffect } from "react";
import { motion, Variants } from "framer-motion";
import { Cpu, Layers, Server } from "lucide-react";
import { CATEGORY_WEIGHTS } from "@/lib/benchmark.ranking";
import type { BenchmarkRunWithResults } from "@/lib/types";

import ComparisonMatrix from "@/components/charts/ComparisonMatrix";
import RadarProfileChart from "@/components/charts/RadarProfileChart";
import SpeedBarChart from "@/components/charts/SpeedBarChart";
import CategoryPassCards from "@/components/charts/CategoryPassCards";

// ── Types ────────────────────────────────────────────────────────────────────

interface BenchmarkChartsProps {
  data: BenchmarkRunWithResults[];
}

type GroupBy = "modelSize" | "quantization" | "offloading";

interface CategoryStats {
  pass: number;
  total: number;
}

interface GroupedStats {
  name: string;
  tokensPerSec: number;
  ttft: number;
  memoryUsage: number;
  byCategory: Record<string, CategoryStats>;
  weightedPassRate: number;
  count: number;
  color: string;
  size?: number;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getModelSize(name: string) {
  const m = name.toLowerCase().match(/(\d+(?:\.\d+)?)b/);
  return m ? parseFloat(m[1]) : 0;
}

function fmt(v: number, d = 1) {
  return Number(v.toFixed(d));
}

const GROUP_COLORS = [
  "#6ee7b7",
  "#93c5fd",
  "#fcd34d",
  "#f9a8d4",
  "#a5b4fc",
  "#67e8f9",
];

// ── Aggregation ──────────────────────────────────────────────────────────────

function aggregate(
  data: BenchmarkRunWithResults[],
  keyFn: (r: BenchmarkRunWithResults) => string
): GroupedStats[] {
  const map: Record<
    string,
    {
      sum: {
        tokensPerSec: number;
        ttft: number;
        memoryUsage: number;
        count: number;
      };
      byCategory: Record<string, CategoryStats>;
      size?: number;
    }
  > = {};

  for (const run of data) {
    const key = keyFn(run);
    if (!map[key])
      map[key] = {
        sum: { tokensPerSec: 0, ttft: 0, memoryUsage: 0, count: 0 },
        byCategory: {},
        size: getModelSize(run.model.name),
      };
    map[key].sum.tokensPerSec += run.tokensPerSec;
    map[key].sum.ttft += run.ttft;
    map[key].sum.memoryUsage += run.model.memoryUsage;
    map[key].sum.count++;
    for (const t of run.testResults) {
      const cat = t.category ?? "other";
      if (!map[key].byCategory[cat])
        map[key].byCategory[cat] = { pass: 0, total: 0 };
      map[key].byCategory[cat].total++;
      if (t.passed) map[key].byCategory[cat].pass++;
    }
  }

  return Object.entries(map).map(([key, { sum, byCategory, size }], i) => {
    let wPass = 0,
      wTotal = 0;
    for (const [cat, { pass, total }] of Object.entries(byCategory)) {
      const w = CATEGORY_WEIGHTS[cat] ?? 1.0;
      wPass += pass * w;
      wTotal += total * w;
    }
    return {
      name: key,
      tokensPerSec: fmt(sum.tokensPerSec / sum.count),
      ttft: fmt(sum.ttft / sum.count, 2),
      memoryUsage: fmt(sum.memoryUsage / sum.count),
      byCategory,
      weightedPassRate: wTotal > 0 ? fmt((wPass / wTotal) * 100) : 0,
      count: sum.count,
      color: GROUP_COLORS[i % GROUP_COLORS.length],
      size,
    };
  });
}

// ── Animations ───────────────────────────────────────────────────────────────

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 280, damping: 22 },
  },
};

// ── Group Configs ────────────────────────────────────────────────────────────

const GROUP_CONFIGS: {
  key: GroupBy;
  label: string;
  icon: React.ElementType;
  keyFn: (r: BenchmarkRunWithResults) => string;
}[] = [
  {
    key: "modelSize",
    label: "Model Size",
    icon: Layers,
    keyFn: (r) => {
      const s = getModelSize(r.model.name);
      return s > 0 ? `${s}B` : r.model.name;
    },
  },
  {
    key: "quantization",
    label: "Quantization",
    icon: Cpu,
    keyFn: (r) =>
      r.model.isQuantized
        ? (r.model.quantizationType ?? "Quantized")
        : "Full Precision",
  },
  {
    key: "offloading",
    label: "CPU Offload",
    icon: Server,
    keyFn: (r) => (r.model.hasOffloadedToCPU ? "GPU + CPU" : "GPU Only"),
  },
];

// ── Main Component ───────────────────────────────────────────────────────────

export default function BenchmarkCharts({ data }: BenchmarkChartsProps) {
  const [activeGroup, setActiveGroup] = useState<GroupBy>("modelSize");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    data.forEach((r) =>
      r.testResults.forEach((t) => cats.add(t.category ?? "other"))
    );
    return [...cats].sort(
      (a, b) => (CATEGORY_WEIGHTS[b] ?? 1) - (CATEGORY_WEIGHTS[a] ?? 1)
    );
  }, [data]);

  const groups = useMemo(() => {
    const cfg = GROUP_CONFIGS.find((g) => g.key === activeGroup)!;
    const raw = aggregate(data, cfg.keyFn);
    return activeGroup === "modelSize"
      ? raw.sort(
          (a, b) =>
            (a.size ?? 0) - (b.size ?? 0) || a.name.localeCompare(b.name)
        )
      : raw.sort((a, b) => a.name.localeCompare(b.name));
  }, [data, activeGroup]);

  const maxes = useMemo(
    () => ({
      tokensPerSec: Math.max(...groups.map((g) => g.tokensPerSec), 1),
      ttft: Math.max(...groups.map((g) => g.ttft), 1),
      memoryUsage: Math.max(...groups.map((g) => g.memoryUsage), 1),
    }),
    [groups]
  );

  const deltas = useMemo(() => {
    const calc = (key: keyof GroupedStats, higherIsBetter: boolean) => {
      const vals = groups.map((g) => g[key] as number);
      const best = higherIsBetter ? Math.max(...vals) : Math.min(...vals);
      return Object.fromEntries(
        groups.map((g) => [
          g.name,
          best !== 0 ? (((g[key] as number) - best) / best) * 100 : 0,
        ])
      );
    };
    return {
      tokensPerSec: calc("tokensPerSec", true),
      ttft: calc("ttft", false),
      memoryUsage: calc("memoryUsage", false),
    };
  }, [groups]);

  const radarData = useMemo(() => {
    const axes = [
      { key: "tokensPerSec", label: "Tok/s", higherIsBetter: true },
      { key: "ttft", label: "TTFT", higherIsBetter: false },
      { key: "memoryUsage", label: "Memory", higherIsBetter: false },
      ...allCategories.map((c) => ({
        key: `cat_${c}`,
        label: c,
        higherIsBetter: true,
      })),
    ];
    return axes.map(({ key, label, higherIsBetter }) => {
      const vals = groups.map((g) => {
        if (key.startsWith("cat_")) {
          const s = g.byCategory[key.slice(4)];
          return s ? (s.pass / s.total) * 100 : 0;
        }
        return g[key as keyof GroupedStats] as number;
      });
      const max = Math.max(...vals, 1),
        min = Math.min(...vals, 0);
      return {
        metric: label,
        ...Object.fromEntries(
          groups.map((g, i) => {
            const norm = max === min ? 1 : (vals[i] - min) / (max - min);
            return [
              g.name,
              Math.round((higherIsBetter ? norm : 1 - norm) * 100),
            ];
          })
        ),
      };
    });
  }, [groups, allCategories]);

  return (
    <div className="w-full space-y-8">
      {/* Tab Switcher */}
      <div className="flex items-center gap-1 p-1 bg-white/5 rounded-2xl border border-white/10 w-fit">
        {GROUP_CONFIGS.map((cfg) => (
          <button
            key={cfg.key}
            onClick={() => setActiveGroup(cfg.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeGroup === cfg.key
                ? "bg-white/10 text-white shadow"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <cfg.icon className="w-4 h-4" />
            {cfg.label}
          </button>
        ))}
      </div>

      <motion.div
        key={activeGroup}
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <ComparisonMatrix
          groups={groups}
          allCategories={allCategories}
          maxes={maxes}
          deltas={deltas}
          totalRuns={data.length}
          itemVariants={item}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RadarProfileChart
            radarData={radarData}
            groups={groups}
            itemVariants={item}
            isMounted={isMounted}
          />
          <SpeedBarChart
            groups={groups}
            itemVariants={item}
            isMounted={isMounted}
          />
        </div>

        <CategoryPassCards
          groups={groups}
          allCategories={allCategories}
          itemVariants={item}
        />
      </motion.div>
    </div>
  );
}