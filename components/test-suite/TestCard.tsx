"use client";

import { useState } from "react";
import {
  Play,
  Check,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
  Terminal,
  Cpu,
  Calculator,
  Languages,
  BookOpen,
  Info,
} from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

// ── Category metadata ────────────────────────────────────────────────────────

function BrainIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
      <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
      <path d="M12 5v14" />
      <path d="M12 12h9" />
      <path d="M12 12H3" />
    </svg>
  );
}

const CATEGORY_METADATA: Record<
  string,
  { icon: any; color: string; bg: string; border: string }
> = {
  reasoning: {
    icon: BrainIcon,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
  coding: {
    icon: Cpu,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  math: {
    icon: Calculator,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
  language: {
    icon: Languages,
    color: "text-pink-400",
    bg: "bg-pink-500/10",
    border: "border-pink-500/20",
  },
  knowledge: {
    icon: BookOpen,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  other: {
    icon: Info,
    color: "text-zinc-400",
    bg: "bg-zinc-500/10",
    border: "border-zinc-500/20",
  },
};

// ── Types ────────────────────────────────────────────────────────────────────

interface TestResult {
  id: number;
  testName: string;
  category: string | null;
  passed: boolean;
  score: number | null;
  durationMs: number | null;
  prompt: string | null;
  expectedResult: string | null;
  actualResponse: string | null;
}

interface TestCardProps {
  test: TestResult;
  index: number;
  isRunning: boolean;
  runningTestId: number | null;
  queueRunning: boolean;
  onRunTest: (test: TestResult) => void;
  onGradeTest: (testId: number, passed: boolean) => void;
}

// ── Component ────────────────────────────────────────────────────────────────

export default function TestCard({
  test,
  index,
  isRunning,
  runningTestId,
  queueRunning,
  onRunTest,
  onGradeTest,
}: TestCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const category = test.category || "other";
  const meta = CATEGORY_METADATA[category] || CATEGORY_METADATA.other;
  const CatIcon = meta.icon;
  const hasRun = test.actualResponse !== null;

  const status = isRunning
    ? "running"
    : hasRun
      ? test.passed
        ? "passed"
        : "failed"
      : "pending";

  return (
    <div
      className={`p-6 transition-all duration-300 hover:bg-white/[0.02] grid grid-cols-1 xl:grid-cols-[380px_1fr_180px] gap-6 items-start ${
        isRunning ? "bg-indigo-500/[0.02]" : ""
      }`}
    >
      {/* Column 1: Test Details */}
      <div className="space-y-4">
        <div className="flex items-start space-x-3">
          <span className="flex-shrink-0 text-xs font-mono font-bold bg-white/5 text-zinc-400 w-6 h-6 rounded-lg flex items-center justify-center border border-white/10">
            {index + 1}
          </span>

          <div className="space-y-1.5 min-w-0">
            <h4 className="text-sm font-bold text-zinc-100 truncate">
              {test.testName}
            </h4>
            <div className="flex items-center space-x-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border uppercase tracking-wider ${meta.bg} ${meta.border} ${meta.color}`}
              >
                <CatIcon className="w-3 h-3 shrink-0" />
                {category}
              </span>

              {test.durationMs && (
                <span className="inline-flex items-center text-[10px] text-zinc-500 font-mono">
                  ({(test.durationMs / 1000).toFixed(2)}s)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Expand/Collapse Requirements */}
        <div className="border border-white/5 rounded-2xl bg-black/20 p-3 space-y-2">
          <button
            onClick={() => setIsExpanded((v) => !v)}
            className="w-full flex items-center justify-between text-[11px] font-bold text-zinc-500 hover:text-zinc-300 transition-colors uppercase"
          >
            <span>Prompt & Expectations</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {isExpanded ? (
            <div className="space-y-3 pt-2 border-t border-white/5 text-xs animate-fadeIn duration-200">
              <div>
                <span className="text-[10px] text-zinc-600 font-semibold uppercase block mb-1">
                  Prompt
                </span>
                <p className="text-zinc-400 bg-white/[0.02] p-2.5 rounded-lg border border-white/5 whitespace-pre-wrap leading-relaxed">
                  {test.prompt}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-600 font-semibold uppercase block mb-1">
                  Expected Outcome
                </span>
                <p className="text-zinc-400 bg-white/[0.02] p-2.5 rounded-lg border border-white/5 whitespace-pre-wrap leading-relaxed font-light italic">
                  {test.expectedResult}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-zinc-600 truncate italic">
              Prompt: &quot;{test.prompt}&quot;
            </p>
          )}
        </div>
      </div>

      {/* Column 2: Terminal Output */}
      <div className="space-y-2 w-full">
        <span className="text-[10px] text-zinc-500 font-semibold uppercase flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          Model Generated Output
        </span>

        <div className="relative group rounded-2xl overflow-hidden border border-white/5 shadow-inner">
          <div className="absolute top-2.5 right-3 flex items-center space-x-1.5 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
          </div>

          <div className="font-mono text-xs bg-black/60 p-4 min-h-[140px] max-h-[220px] overflow-y-auto whitespace-pre-wrap leading-relaxed break-words text-zinc-300">
            {test.actualResponse ? (
              test.actualResponse
            ) : isRunning ? (
              <div className="text-indigo-400/70 italic flex items-center gap-2 animate-pulse py-4 justify-center">
                <Loader2 className="w-4 h-4 animate-spin shrink-0 text-indigo-400" />
                <span>Ollama processing on stream...</span>
              </div>
            ) : (
              <div className="text-zinc-700 italic flex items-center justify-center py-6 text-center text-[11px]">
                [ Awaiting execution. Click &quot;Run Test&quot; to trigger
                inference. ]
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Column 3: Grading & Actions */}
      <div className="space-y-3 w-full flex flex-col items-center xl:items-end justify-center h-full pt-4 xl:pt-8">
        {/* Status Badge */}
        <div className="w-full flex justify-center xl:justify-end">
          <StatusBadge status={status} />
        </div>

        {/* Run Test Button */}
        <button
          onClick={() => onRunTest(test)}
          disabled={isRunning || runningTestId !== null || queueRunning}
          className="w-full flex items-center justify-center space-x-2 bg-white/5 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed border border-white/10 text-zinc-300 font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors shadow-inner"
        >
          {isRunning ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          <span>{hasRun ? "Rerun Test" : "Run Test"}</span>
        </button>

        {/* Manual Grading */}
        {hasRun && (
          <div className="grid grid-cols-2 gap-2 w-full">
            <button
              onClick={() => onGradeTest(test.id, true)}
              disabled={isRunning || runningTestId !== null || queueRunning}
              className={`flex items-center justify-center space-x-1 py-1.5 rounded-lg text-xs font-bold border transition-all duration-300 shadow-inner ${
                test.passed
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-md shadow-emerald-500/5"
                  : "bg-black/25 text-zinc-500 border-white/5 hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/20"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Pass</span>
            </button>

            <button
              onClick={() => onGradeTest(test.id, false)}
              disabled={isRunning || runningTestId !== null || queueRunning}
              className={`flex items-center justify-center space-x-1 py-1.5 rounded-lg text-xs font-bold border transition-all duration-300 shadow-inner ${
                !test.passed
                  ? "bg-rose-500/20 text-rose-400 border-rose-500/50 shadow-md shadow-rose-500/5"
                  : "bg-black/25 text-zinc-500 border-white/5 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/20"
              }`}
            >
              <X className="w-3.5 h-3.5" />
              <span>Fail</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
