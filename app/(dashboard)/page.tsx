import prisma from "@/lib/prisma";
import BenchmarkCharts from "@/components/BenchmarkCharts";
import { Activity, Database, Zap } from "lucide-react";
import WinnerShowcase from "@/components/WinnerShowcase";
import WinnerToggle from "@/components/WinnerToggle";
import PageShell from "@/components/layout/PageShell";

export const revalidate = 0; // Ensures data is fetched on every request

export default async function Home() {
  const benchmarkRuns = await prisma.benchmarkRun.findMany({
    orderBy: { createdAt: "desc" },
    include: { testResults: true, model: true },
  });

  return (
    <PageShell>
      <header className="mb-20 mt-16 text-center space-y-8">
        <div className="inline-flex items-center justify-center space-x-3 bg-white/5 border border-white/10 rounded-full px-6 py-2.5 backdrop-blur-md mb-4 shadow-lg shadow-black/50">
          <Zap className="w-5 h-5 text-indigo-400" />
          <span className="text-sm font-semibold tracking-widest text-zinc-300 uppercase">Performance Metrics</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-zinc-600 drop-shadow-sm">
          LLM Benchmark Dashboard
        </h1>

        <p className="max-w-2xl mx-auto text-lg md:text-xl text-zinc-400 font-light leading-relaxed">
          Deep analysis of memory footprint, throughput, and latency across various model sizes, quantization states, and hardware offloading.
        </p>

        <WinnerToggle>
          <WinnerShowcase />
        </WinnerToggle>

        {/* Quick Stats overview */}
        <div className="flex justify-center gap-8 mt-12">
          <div className="flex items-center space-x-3 text-zinc-400 bg-white/[0.03] px-5 py-2.5 rounded-2xl border border-white/5 shadow-inner">
            <Database className="w-5 h-5 text-emerald-400" />
            <span className="font-medium text-zinc-200">{benchmarkRuns.length}</span>
            <span className="text-sm">Runs Logged</span>
          </div>
          <div className="flex items-center space-x-3 text-zinc-400 bg-white/[0.03] px-5 py-2.5 rounded-2xl border border-white/5 shadow-inner">
            <Activity className="w-5 h-5 text-amber-400 animate-pulse" />
            <span className="font-medium text-zinc-200">Real-time</span>
            <span className="text-sm">Telemetry</span>
          </div>
        </div>
      </header>

      {benchmarkRuns.length > 0 ? (
        <BenchmarkCharts data={benchmarkRuns} />
      ) : (
        <div className="max-w-xl mx-auto text-center py-32 bg-white/5 backdrop-blur-2xl rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />
          <div className="relative z-10">
            <Database className="w-16 h-16 text-zinc-600 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-zinc-200 mb-3">Awaiting Telemetry</h3>
            <p className="text-zinc-500 text-lg max-w-md mx-auto">
              Go to the admin panel to dispatch your first benchmark run. Visualizations will appear here in real-time.
            </p>
          </div>
        </div>
      )}
    </PageShell>
  );
}
