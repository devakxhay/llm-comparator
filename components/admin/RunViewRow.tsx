"use client";

import { Fragment } from "react";
import {
  ChevronDown,
  ChevronRight,
  FlaskConical,
  CheckCircle,
  XCircle,
} from "lucide-react";
import type { RunWithTests } from "@/lib/types";

interface RunViewRowProps {
  run: RunWithTests;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onStartEdit: () => void;
  onDelete: () => void;
}

export default function RunViewRow({
  run,
  isExpanded,
  onToggleExpand,
  onStartEdit,
  onDelete,
}: RunViewRowProps) {
  const passCount = run.testResults.filter((t) => t.passed).length;
  const total = run.testResults.length;

  return (
    <Fragment>
      <tr className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
        {/* expand toggle */}
        <td className="px-3 py-3">
          {total > 0 && (
            <button
              onClick={onToggleExpand}
              className="text-zinc-600 hover:text-zinc-300 transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}
        </td>
        <td className="px-4 py-3 font-mono text-xs text-zinc-400">
          {run.sessionId}
        </td>
        <td className="px-4 py-3 text-zinc-200">{run.model.name}</td>
        <td className="px-4 py-3 font-mono">{run.model.memoryUsage} MB</td>
        <td className="px-4 py-3 font-mono">{run.tokensPerSec}</td>
        <td className="px-4 py-3 font-mono">{run.ttft}s</td>
        <td className="px-4 py-3 text-center">
          {run.model.hasOffloadedToCPU ? (
            "✅"
          ) : (
            <span className="text-zinc-700">—</span>
          )}
        </td>
        <td className="px-4 py-3 text-center">
          {run.model.isQuantized ? (
            "✅"
          ) : (
            <span className="text-zinc-700">—</span>
          )}
        </td>
        <td className="px-4 py-3 text-center">
          {total === 0 ? (
            <span className="text-zinc-700 text-xs">—</span>
          ) : (
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                passCount === total
                  ? "bg-emerald-500/15 text-emerald-400"
                  : passCount === 0
                    ? "bg-rose-500/15 text-rose-400"
                    : "bg-amber-500/15 text-amber-400"
              }`}
            >
              {passCount}/{total}
            </span>
          )}
        </td>
        <td className="px-4 py-3 text-right space-x-2">
          <button
            onClick={onStartEdit}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-1 px-3 rounded-lg text-xs transition-colors"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="bg-rose-600/80 hover:bg-rose-500 text-white font-medium py-1 px-3 rounded-lg text-xs transition-colors"
          >
            Delete
          </button>
        </td>
      </tr>

      {/* Expanded test results */}
      {isExpanded && total > 0 && (
        <tr className="border-b border-white/5 bg-white/[0.02]">
          <td colSpan={10} className="px-8 py-3">
            <div className="flex items-center gap-2 mb-2">
              <FlaskConical className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Test Results
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {run.testResults.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-1.5 bg-white/5 border border-white/[0.08] rounded-lg px-3 py-1.5"
                >
                  {t.passed ? (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  )}
                  <span className="text-xs font-medium text-zinc-200">
                    {t.testName}
                  </span>
                  {t.category && (
                    <span className="text-[10px] text-zinc-600 border border-white/10 rounded px-1">
                      {t.category}
                    </span>
                  )}
                  {t.score != null && (
                    <span className="text-[10px] font-mono text-zinc-400">
                      {t.score}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  );
}
