"use client";

import { Trash2 } from "lucide-react";
import { TEST_CATEGORIES, INPUT_CLS } from "@/lib/constants";
import type { TestRow } from "@/lib/types";

interface TestRowEditorProps {
  rows: TestRow[];
  onUpdate: (id: number | string, patch: Partial<TestRow>) => void;
  onRemove: (id: number | string) => void;
  /** Column grid template — allows callers to customise layout */
  gridCols?: string;
}

const DEFAULT_GRID = "grid-cols-[1fr_120px_80px_60px_28px]";

/**
 * Reusable test-row editor grid used by:
 * - AdminTable (inline edit mode)
 * - AddRunForm (new run test results)
 */
export default function TestRowEditor({
  rows,
  onUpdate,
  onRemove,
  gridCols = DEFAULT_GRID,
}: TestRowEditorProps) {
  return (
    <div className="space-y-1.5">
      {/* Header */}
      <div
        className={`grid ${gridCols} gap-2 px-2 text-[10px] font-medium text-zinc-600 uppercase tracking-wider`}
      >
        <span>Test Name</span>
        <span>Category</span>
        <span>Score</span>
        <span className="text-center">Pass</span>
        <span />
      </div>

      {/* Rows */}
      {rows.map((row) => (
        <div
          key={row.id}
          className={`grid ${gridCols} gap-2 items-center bg-white/[0.03] border border-white/[0.07] rounded-xl px-3 py-2`}
        >
          <input
            type="text"
            value={row.testName}
            onChange={(e) => onUpdate(row.id, { testName: e.target.value })}
            placeholder="e.g. gsm8k"
            className={`${INPUT_CLS} px-2 py-1 text-xs w-full`}
          />
          <select
            value={row.category}
            onChange={(e) => onUpdate(row.id, { category: e.target.value })}
            className={`${INPUT_CLS} px-2 py-1 text-xs appearance-none`}
          >
            {TEST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={row.score}
            onChange={(e) => onUpdate(row.id, { score: e.target.value })}
            placeholder="—"
            min="0"
            max="100"
            step="0.1"
            className={`${INPUT_CLS} px-2 py-1 text-xs`}
          />
          <div className="flex justify-center">
            <input
              type="checkbox"
              checked={row.passed}
              onChange={(e) => onUpdate(row.id, { passed: e.target.checked })}
              className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={() => onRemove(row.id)}
            className="flex items-center justify-center text-zinc-700 hover:text-rose-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
