"use client";

import { Trophy } from "lucide-react";

interface SessionMetricsProps {
  completedTests: number;
  totalTests: number;
  passedTests: number;
  passRate: number;
  tokensPerSec: number;
  ttft: number;
}

export default function SessionMetrics({
  completedTests,
  totalTests,
  passedTests,
  passRate,
  tokensPerSec,
  ttft,
}: SessionMetricsProps) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6 backdrop-blur-md relative overflow-hidden flex flex-col justify-between min-h-[220px]">
      <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-[50px] -mr-16 -mt-16 pointer-events-none" />

      <div className="relative z-10 space-y-3">
        <h3 className="text-sm font-semibold tracking-wider uppercase text-zinc-400 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-violet-400" />
          Active Session Metrics
        </h3>

        <div className="grid grid-cols-2 gap-4 pt-1">
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-3 shadow-inner">
            <div className="text-[10px] text-zinc-500 uppercase font-semibold">
              Evaluations
            </div>
            <div className="text-xl font-bold text-zinc-200 mt-1 flex items-baseline gap-1">
              <span>{completedTests}</span>
              <span className="text-xs text-zinc-600 font-normal">
                / {totalTests}
              </span>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-3 shadow-inner">
            <div className="text-[10px] text-zinc-500 uppercase font-semibold">
              Pass Score
            </div>
            <div
              className={`text-xl font-bold mt-1 flex items-baseline gap-1.5 ${
                passRate >= 75
                  ? "text-emerald-400"
                  : passRate >= 50
                    ? "text-amber-400"
                    : "text-rose-400"
              }`}
            >
              <span>{passRate}%</span>
              <span className="text-[10px] text-zinc-600 font-normal">
                ({passedTests} passed)
              </span>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-3 shadow-inner">
            <div className="text-[10px] text-zinc-500 uppercase font-semibold">
              Avg Throughput
            </div>
            <div className="text-xl font-mono font-bold text-indigo-400 mt-1">
              {tokensPerSec > 0 ? `${tokensPerSec} t/s` : "—"}
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-3 shadow-inner">
            <div className="text-[10px] text-zinc-500 uppercase font-semibold">
              Avg Latency
            </div>
            <div className="text-xl font-mono font-bold text-amber-400 mt-1">
              {ttft > 0 ? `${ttft}s` : "—"}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full bg-white/5 h-2 rounded-full overflow-hidden mt-4 shadow-inner">
        <div
          className="bg-indigo-500 h-full rounded-full transition-all duration-500"
          style={{
            width: `${totalTests > 0 ? (completedTests / totalTests) * 100 : 0}%`,
          }}
        />
      </div>
    </div>
  );
}
