"use client";

import { motion, Variants } from "framer-motion";
import { Zap } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

interface GroupInfo {
  name: string;
  tokensPerSec: number;
  color: string;
}

interface SpeedBarChartProps {
  groups: GroupInfo[];
  itemVariants: Variants;
  isMounted: boolean;
}

const tooltipStyle = {
  contentStyle: {
    background: "#18181b",
    border: "1px solid #27272a",
    borderRadius: 12,
    fontSize: 12,
    color: "#e4e4e7",
  },
  cursor: { fill: "#ffffff06" },
};

export default function SpeedBarChart({
  groups,
  itemVariants,
  isMounted,
}: SpeedBarChartProps) {
  return (
    <motion.div
      variants={itemVariants}
      className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-emerald-400" />
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Speed · Tokens / sec
        </span>
      </div>

      <div className="h-72 flex items-center justify-center">
        {isMounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={groups}
              margin={{ top: 4, right: 0, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#ffffff0d"
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717a", fontSize: 11 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717a", fontSize: 11 }}
              />
              <Tooltip
                {...tooltipStyle}
                formatter={(v: any) => [`${v} t/s`, "Tokens/sec"]}
              />
              <Bar dataKey="tokensPerSec" radius={[6, 6, 0, 0]}>
                {groups.map((g) => (
                  <Cell key={g.name} fill={g.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-zinc-600 text-xs italic">Loading chart...</div>
        )}
      </div>
    </motion.div>
  );
}
