"use client";

import { FlaskConical, Plus, Loader2, Trash2 } from "lucide-react";
import { TEST_CATEGORIES } from "@/lib/constants";

interface EvalRow {
  savedId?: number;
  testName: string;
  category: string;
  passed: boolean;
  saving?: boolean;
}

interface EvaluationPanelProps {
  runId: number;
  evalRows: Map<number, EvalRow>;
  onAddRow: () => void;
  onPatchRow: (key: number, patch: Partial<EvalRow>) => void;
  onSaveRow: (key: number) => Promise<void>;
  onRemoveRow: (key: number) => Promise<void>;
}

export default function EvaluationPanel({
  runId,
  evalRows,
  onAddRow,
  onPatchRow,
  onSaveRow,
  onRemoveRow,
}: EvaluationPanelProps) {
  return (
    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-indigo-400" />
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Manual Evaluation
          </h4>
          <span className="text-[11px] text-zinc-600">
            ({evalRows.size} test{evalRows.size !== 1 ? "s" : ""})
          </span>
        </div>
        <button
          type="button"
          onClick={onAddRow}
          className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 hover:border-indigo-400/50 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Plus className="w-3 h-3" /> Add Test
        </button>
      </div>

      {evalRows.size === 0 ? (
        <p className="text-center text-[12px] text-zinc-600 border border-dashed border-white/10 rounded-xl py-5">
          Click "Add Test" to record evaluation results for this run.
        </p>
      ) : (
        <div className="space-y-2">
          {/* Column labels */}
          <div className="grid grid-cols-[1fr_140px_72px_auto] gap-3 px-1 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
            <span>Test Name</span>
            <span>Category</span>
            <span className="text-center">Passed?</span>
            <span />
          </div>

          {Array.from(evalRows.entries()).map(([key, row]) => (
            <div
              key={key}
              className="grid grid-cols-[1fr_140px_72px_auto] gap-3 items-center bg-white/[0.03] border border-white/[0.07] rounded-xl px-3 py-2.5"
            >
              {/* Test name */}
              <input
                type="text"
                value={row.testName}
                onChange={(e) => onPatchRow(key, { testName: e.target.value })}
                placeholder="e.g. gsm8k, hellaswag…"
                className="bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-100 placeholder:text-zinc-700 w-full"
              />

              {/* Category */}
              <select
                value={row.category}
                onChange={(e) => onPatchRow(key, { category: e.target.value })}
                className="bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-100 appearance-none w-full"
              >
                {TEST_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              {/* Passed toggle */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => onPatchRow(key, { passed: !row.passed })}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
                    row.passed
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25"
                      : "bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20"
                  }`}
                >
                  {row.passed ? "✓ Yes" : "✗ No"}
                </button>
              </div>

              {/* Save + Remove */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSaveRow(key)}
                  disabled={row.saving || !row.testName.trim()}
                  title="Save to database"
                  className="flex items-center justify-center text-[11px] px-2 py-1 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium min-w-[40px]"
                >
                  {row.saving ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveRow(key)}
                  title="Remove row"
                  className="text-zinc-600 hover:text-rose-400 transition-colors p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
