"use client";

import { motion, Variants } from "framer-motion";
import {
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  Tooltip,
} from "recharts";

interface GroupInfo {
  name: string;
  color: string;
}

interface RadarProfileChartProps {
  radarData: Record<string, any>[];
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

export default function RadarProfileChart({
  radarData,
  groups,
  itemVariants,
  isMounted,
}: RadarProfileChartProps) {
  return (
    <motion.div
      variants={itemVariants}
      className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Overall Profile
        </span>
        <span className="text-[11px] text-zinc-600 ml-auto">
          normalised · higher = better
        </span>
      </div>

      <div className="h-72 flex items-center justify-center">
        {isMounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart
              data={radarData}
              margin={{ top: 10, right: 30, left: 30, bottom: 10 }}
            >
              <PolarGrid stroke="#ffffff15" />
              <PolarAngleAxis
                dataKey="metric"
                tick={{ fill: "#71717a", fontSize: 10 }}
              />
              <Tooltip
                {...tooltipStyle}
                formatter={(v: any) => [typeof v === "number" ? `${v}` : v, ""]}
              />
              {groups.map((g) => (
                <Radar
                  key={g.name}
                  name={g.name}
                  dataKey={g.name}
                  stroke={g.color}
                  fill={g.color}
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
              ))}
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-zinc-600 text-xs italic">Loading chart...</div>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mt-2">
        {groups.map((g) => (
          <div key={g.name} className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ background: g.color }}
            />
            <span className="text-[11px] text-zinc-400">{g.name}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
