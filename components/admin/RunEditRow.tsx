"use client";

import { Plus, FlaskConical } from "lucide-react";
import { INPUT_CLS } from "@/lib/constants";
import { useTestRows } from "@/hooks/useTestRows";
import TestRowEditor from "@/components/ui/TestRowEditor";
import type { RunWithTests, TestRow } from "@/lib/types";

interface RunEditRowProps {
  run: RunWithTests;
  models: { name: string }[];
  onSave: (e: React.FormEvent<HTMLFormElement>, id: number, testRows: TestRow[], deletedTestIds: number[]) => void;
  onCancel: () => void;
}

export default function RunEditRow({
  run,
  models,
  onSave,
  onCancel,
}: RunEditRowProps) {
  const { rows, deletedIds, addRow, removeRow, updateRow } = useTestRows(
    run.testResults.map((t) => ({
      id: t.id,
      testName: t.testName,
      category: t.category ?? "reasoning",
      passed: t.passed,
      score: t.score != null ? String(t.score) : "",
    }))
  );

  return (
    <tr className="border-b border-indigo-500/20 bg-indigo-500/[0.04]">
      <td colSpan={10} className="p-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(e, run.id, rows, deletedIds);
          }}
          className="p-6 space-y-5"
        >
          {/* Core fields */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                Session ID
              </label>
              <input
                type="text"
                name="sessionId"
                defaultValue={run.sessionId}
                className={INPUT_CLS}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] text-zinc-500 mb-1">
                Model
              </label>
              <select
                name="modelName"
                defaultValue={run.model.name}
                className={INPUT_CLS + " appearance-none"}
              >
                {models.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                Memory (MB)
              </label>
              <input
                type="number"
                step="0.01"
                name="memoryUsage"
                defaultValue={run.model.memoryUsage}
                required
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                Tokens/sec
              </label>
              <input
                type="number"
                step="0.01"
                name="tokensPerSec"
                defaultValue={run.tokensPerSec}
                required
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                TTFT (s)
              </label>
              <input
                type="number"
                step="0.001"
                name="ttft"
                defaultValue={run.ttft}
                required
                className={INPUT_CLS}
              />
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                name="hasOffloadedToCPU"
                defaultChecked={run.model.hasOffloadedToCPU}
                className="w-4 h-4 rounded accent-indigo-500"
              />
              Offloaded to CPU
            </label>
            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                name="isQuantized"
                defaultChecked={run.model.isQuantized}
                className="w-4 h-4 rounded accent-indigo-500"
              />
              Quantized
            </label>
            {run.model.isQuantized && (
              <input
                type="text"
                name="quantizationType"
                defaultValue={run.model.quantizationType ?? ""}
                placeholder="e.g. Q4_K_M"
                className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-100 w-32"
              />
            )}
          </div>

          {/* Test results editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Test Results
                </span>
                <span className="text-[11px] text-zinc-600">
                  ({rows.length})
                </span>
              </div>
              <button
                type="button"
                onClick={addRow}
                className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 hover:border-indigo-400/50 px-2.5 py-1 rounded-lg transition-colors"
              >
                <Plus className="w-3 h-3" /> Add Test
              </button>
            </div>

            {rows.length === 0 ? (
              <div className="border border-dashed border-white/10 rounded-xl py-4 text-center text-zinc-600 text-xs">
                No tests — click &quot;Add Test&quot; to record results
              </div>
            ) : (
              <TestRowEditor
                rows={rows}
                onUpdate={updateRow}
                onRemove={removeRow}
              />
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="bg-white/5 hover:bg-white/10 text-zinc-300 font-medium py-1.5 px-4 rounded-lg text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-1.5 px-4 rounded-lg text-sm transition-colors shadow-lg shadow-emerald-500/20"
            >
              Save
            </button>
          </div>
        </form>
      </td>
    </tr>
  );
}
