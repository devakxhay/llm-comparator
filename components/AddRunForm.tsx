"use client";

import { useState } from "react";
import { Plus, Trash2, FlaskConical } from "lucide-react";

interface LlmModel { name: string }

const TEST_CATEGORIES = ["reasoning", "knowledge", "coding", "math", "language", "other"];

interface TestRow {
  id: number;
  testName: string;
  category: string;
  passed: boolean;
  score: string;
}

let _id = 0;
const newRow = (): TestRow => ({
  id: ++_id,
  testName: "",
  category: "reasoning",
  passed: false,
  score: "",
});

const inputCls =
  "w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-100 placeholder:text-zinc-600";

export default function AddRunForm({
  models,
  action,
}: {
  models: LlmModel[];
  action: (fd: FormData) => Promise<void>;
}) {
  const [tests, setTests] = useState<TestRow[]>([]);
  const [isQuantized, setIsQuantized] = useState(false);

  function addTest() {
    setTests((t) => [...t, newRow()]);
  }

  function removeTest(id: number) {
    setTests((t) => t.filter((r) => r.id !== id));
  }

  function updateTest(id: number, patch: Partial<TestRow>) {
    setTests((t) => t.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />

      <h2 className="text-xl font-semibold mb-6 text-zinc-200 relative z-10">Add Benchmark Run</h2>

      <form action={action} className="relative z-10 space-y-6">
        {/* ── Core metrics ── */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Session ID</label>
            <input
              type="text"
              name="sessionId"
              defaultValue="gtx1650-session"
              required
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Model</label>
            <select name="modelName" required className={inputCls + " appearance-none"}>
              {models.map((m) => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Memory (MB)</label>
            <input type="number" step="0.01" name="memoryUsage" required placeholder="e.g. 4096" className={inputCls} />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Tokens / sec</label>
            <input type="number" step="0.01" name="tokensPerSec" required placeholder="e.g. 32.5" className={inputCls} />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">TTFT (s)</label>
            <input type="number" step="0.001" name="ttft" required placeholder="e.g. 0.42" className={inputCls} />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Prompt Tokens</label>
            <input type="number" name="promptTokens" defaultValue="0" className={inputCls} />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Output Tokens</label>
            <input type="number" name="outputTokens" defaultValue="0" className={inputCls} />
          </div>
        </div>

        {/* ── Flags ── */}
        <div className="flex flex-wrap gap-6">
          {/* CPU offload */}
          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              name="hasOffloadedToCPU"
              className="w-4 h-4 rounded accent-indigo-500"
            />
            <span className="text-sm text-zinc-300 group-hover:text-zinc-100 transition-colors">
              Offloaded to CPU
            </span>
          </label>

          {/* Quantized toggle */}
          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              name="isQuantized"
              checked={isQuantized}
              onChange={(e) => setIsQuantized(e.target.checked)}
              className="w-4 h-4 rounded accent-indigo-500"
            />
            <span className="text-sm text-zinc-300 group-hover:text-zinc-100 transition-colors">
              Quantized
            </span>
          </label>

          {isQuantized && (
            <input
              type="text"
              name="quantizationType"
              placeholder="e.g. Q4_K_M"
              className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-100 w-36"
            />
          )}
        </div>

        {/* ── Test results ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-medium text-zinc-300">Test Results</span>
              <span className="text-xs text-zinc-600">({tests.length} added)</span>
            </div>
            <button
              type="button"
              onClick={addTest}
              className="flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 hover:border-indigo-400/50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Test
            </button>
          </div>

          {tests.length === 0 ? (
            <div className="border border-dashed border-white/10 rounded-xl py-6 text-center text-zinc-600 text-sm">
              No tests added — click "Add Test" to record pass/fail results
            </div>
          ) : (
            <div className="space-y-2">
              {/* header */}
              <div className="grid grid-cols-[1fr_1fr_80px_80px_32px] gap-2 px-3 text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
                <span>Test Name</span>
                <span>Category</span>
                <span>Score (0–100)</span>
                <span className="text-center">Passed</span>
                <span />
              </div>

              {tests.map((row, i) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[1fr_1fr_80px_80px_32px] gap-2 items-center bg-white/[0.03] border border-white/[0.07] rounded-xl px-3 py-2"
                >
                  <input
                    type="text"
                    name={`tests[${i}][testName]`}
                    value={row.testName}
                    onChange={(e) => updateTest(row.id, { testName: e.target.value })}
                    placeholder="e.g. gsm8k"
                    required
                    className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-100 w-full placeholder:text-zinc-600"
                  />

                  <select
                    name={`tests[${i}][category]`}
                    value={row.category}
                    onChange={(e) => updateTest(row.id, { category: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-100 w-full appearance-none"
                  >
                    {TEST_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  <input
                    type="number"
                    name={`tests[${i}][score]`}
                    value={row.score}
                    onChange={(e) => updateTest(row.id, { score: e.target.value })}
                    placeholder="—"
                    min="0"
                    max="100"
                    step="0.1"
                    className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-100 w-full placeholder:text-zinc-600"
                  />

                  <div className="flex justify-center">
                    <input
                      type="checkbox"
                      name={`tests[${i}][passed]`}
                      checked={row.passed}
                      onChange={(e) => updateTest(row.id, { passed: e.target.checked })}
                      className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeTest(row.id)}
                    className="flex items-center justify-center text-zinc-600 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Submit ── */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 px-6 rounded-xl text-sm transition-colors shadow-lg shadow-indigo-500/20"
          >
            Add Run
          </button>
        </div>
      </form>
    </div>
  );
}