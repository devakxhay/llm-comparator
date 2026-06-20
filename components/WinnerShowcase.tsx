import prisma from "@/lib/prisma";
import { Trophy, Zap, Clock, HardDrive, FlaskConical, Cpu, Server } from "lucide-react";
import { rankRuns, WEIGHT_PRESETS, RankedRun } from "@/lib/benchmark.ranking";

async function getWinner(): Promise<RankedRun | null> {
  const runs = await prisma.benchmarkRun.findMany({
    include: { testResults: true, model: true },
  });
  if (runs.length === 0) return null;
  return rankRuns(runs, WEIGHT_PRESETS.balanced)[0];
}

function ScoreBadge({ value, max, label, unit, icon: Icon, color }: {
  value: number; max: number; label: string; unit: string;
  icon: React.ElementType; color: string;
}) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5" style={{ color }} />
          <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{label}</span>
        </div>
        <span className="text-sm font-mono font-semibold text-zinc-200">
          {value}<span className="text-zinc-600 text-xs ml-0.5">{unit}</span>
        </span>
      </div>
      <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

export default async function WinnerShowcase() {
  const winner = await getWinner();

  if (!winner) {
    return (
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 text-center text-zinc-600 text-sm">
        No benchmark runs yet.
      </div>
    );
  }

  const passCount = winner.testResults.filter(t => t.passed).length;
  const totalTests = winner.testResults.length;
  const scorePercent = Math.round(winner.score * 100);

  // group test results by category
  const byCategory = winner.testResults.reduce((acc, t) => {
    const cat = t.category ?? "other";
    if (!acc[cat]) acc[cat] = { pass: 0, total: 0 };
    acc[cat].total++;
    if (t.passed) acc[cat].pass++;
    return acc;
  }, {} as Record<string, { pass: number; total: number }>);

  return (
    <div className="relative rounded-[2rem] overflow-hidden border border-white/10 bg-[#0c0c0f]">
      {/* ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-[120px] opacity-20"
          style={{ background: "radial-gradient(ellipse, #f59e0b 0%, transparent 70%)" }} />
      </div>

      {/* header */}
      <div className="relative px-8 pt-8 pb-6 border-b border-white/[0.06] flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Trophy className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-400/80 uppercase tracking-widest mb-0.5">Top Performer</p>
            <h2 className="text-xl font-bold text-zinc-100 leading-tight">{winner.model.name}</h2>
          </div>
        </div>

        {/* composite score ring */}
        <div className="relative flex items-center justify-center w-16 h-16 shrink-0">
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="28" fill="none" stroke="#ffffff08" strokeWidth="4" />
            <circle
              cx="32" cy="32" r="28" fill="none"
              stroke="#f59e0b" strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 28}`}
              strokeDashoffset={`${2 * Math.PI * 28 * (1 - winner.score)}`}
            />
          </svg>
          <div className="text-center">
            <div className="text-sm font-bold text-amber-400 leading-none">{scorePercent}</div>
            <div className="text-[9px] text-zinc-600 leading-none mt-0.5">score</div>
          </div>
        </div>
      </div>

      {/* metrics */}
      <div className="relative px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 border-b border-white/[0.06]">
        <ScoreBadge value={winner.tokensPerSec} max={200} label="Tokens/sec" unit="t/s" icon={Zap} color="#6ee7b7" />
        <ScoreBadge value={winner.ttft} max={5} label="TTFT" unit="s" icon={Clock} color="#fcd34d" />
        <ScoreBadge value={winner.model.memoryUsage} max={16000} label="Memory" unit="MB" icon={HardDrive} color="#93c5fd" />
      </div>

      {/* flags + test results */}
      <div className="relative px-8 py-6 flex flex-col sm:flex-row gap-6">

        {/* flags */}
        <div className="flex flex-wrap gap-2 items-start content-start">
          {winner.model.isQuantized && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Cpu className="w-3 h-3" />{winner.model.quantizationType ?? "Quantized"}
            </span>
          )}
          {winner.model.hasOffloadedToCPU && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400">
              <Server className="w-3 h-3" />CPU Offload
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-400">
            {winner.sessionId}
          </span>
        </div>

        {/* test pass rates by category */}
        {totalTests > 0 && (
          <div className="sm:ml-auto flex flex-col gap-2 min-w-[180px]">
            <div className="flex items-center gap-1.5 mb-1">
              <FlaskConical className="w-3.5 h-3.5 text-zinc-500" />
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Tests {passCount}/{totalTests}
              </span>
            </div>
            {Object.entries(byCategory).map(([cat, { pass, total }]) => (
              <div key={cat} className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-600 w-20 capitalize">{cat}</span>
                <div className="flex-1 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(pass / total) * 100}%`,
                      background: pass === total ? "#6ee7b7" : pass === 0 ? "#fb7185" : "#fcd34d",
                    }}
                  />
                </div>
                <span className="text-[11px] font-mono text-zinc-500 w-8 text-right">{pass}/{total}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}