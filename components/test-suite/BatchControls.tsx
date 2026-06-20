"use client";

import { Play, Check, X, Loader2, Sparkles } from "lucide-react";

interface BatchControlsProps {
  onRunAll: () => void;
  onBulkPass: () => void;
  onBulkFail: () => void;
  remainingTests: number;
  completedTests: number;
  queueRunning: boolean;
  runningTestId: number | null;
  bulkActionLoading: boolean;
}

export default function BatchControls({
  onRunAll,
  onBulkPass,
  onBulkFail,
  remainingTests,
  completedTests,
  queueRunning,
  runningTestId,
  bulkActionLoading,
}: BatchControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/[0.02] border border-white/5 p-4 rounded-2xl">
      <div className="flex items-center space-x-2 text-zinc-400 text-xs font-semibold uppercase tracking-wider pl-1">
        <Sparkles className="w-4 h-4 text-violet-400" />
        <span>Suite Session Control</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Run Sequential Queue */}
        <button
          onClick={onRunAll}
          disabled={
            queueRunning || runningTestId !== null || remainingTests === 0
          }
          className="flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/30 hover:border-indigo-500/50 hover:bg-indigo-500/25 disabled:opacity-40 disabled:cursor-not-allowed text-indigo-300 font-medium py-2 px-4 rounded-xl text-xs transition-all duration-300"
        >
          {queueRunning ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>Sequential Queue Running...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>Run Remaining Tests ({remainingTests})</span>
            </>
          )}
        </button>

        {/* Bulk Grade: Pass */}
        <button
          onClick={onBulkPass}
          disabled={bulkActionLoading || completedTests === 0}
          className="flex items-center space-x-1.5 bg-emerald-500/10 border border-emerald-500/20 hover:border-emerald-500/40 hover:bg-emerald-500/20 disabled:opacity-40 disabled:cursor-not-allowed text-emerald-400 font-medium py-2 px-3 rounded-xl text-xs transition-all duration-300 shadow-inner"
        >
          {bulkActionLoading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Check className="w-3.5 h-3.5" />
          )}
          <span>Mark All Passed</span>
        </button>

        {/* Bulk Grade: Fail */}
        <button
          onClick={onBulkFail}
          disabled={bulkActionLoading || completedTests === 0}
          className="flex items-center space-x-1.5 bg-rose-500/10 border border-rose-500/20 hover:border-rose-500/40 hover:bg-rose-500/20 disabled:opacity-40 disabled:cursor-not-allowed text-rose-400 font-medium py-2 px-3 rounded-xl text-xs transition-all duration-300 shadow-inner"
        >
          {bulkActionLoading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <X className="w-3.5 h-3.5" />
          )}
          <span>Mark All Failed</span>
        </button>
      </div>
    </div>
  );
}
