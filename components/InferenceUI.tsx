"use client";

import { useState, useEffect } from "react";
import { runInference } from "@/app/actions/api/ollama.api";
import { upsertTestResult, deleteTestResult } from "@/app/actions/benchmark.actions";
import { Loader2, Play, CheckCircle2, AlertCircle } from "lucide-react";
import EvaluationPanel from "@/components/admin/EvaluationPanel";
import type { LlmModel } from "@/lib/types";

interface EvalRow {
  savedId?: number;
  testName: string;
  category: string;
  passed: boolean;
  saving?: boolean;
}

let _tmpKey = 0;

export default function InferenceUI({ models }: { models: LlmModel[] }) {
  const [modelName, setModelName] = useState(models[0]?.name || "");
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; responseText?: string; metrics?: any; error?: string } | null>(null);
  const [evalRows, setEvalRows] = useState<Map<number, EvalRow>>(new Map());
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!modelName || !prompt) return;

    setIsLoading(true);
    setResult(null);
    setEvalRows(new Map());

    try {
      const res = await runInference(modelName, prompt);
      setResult(res as any);
    } catch (error: any) {
      setResult({ success: false, error: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  function addRow() {
    const key = ++_tmpKey;
    setEvalRows((prev) => {
      const next = new Map(prev);
      next.set(key, { testName: "", category: "reasoning", passed: false });
      return next;
    });
  }

  function patchRow(key: number, patch: Partial<EvalRow>) {
    setEvalRows((prev) => {
      const next = new Map(prev);
      const row = next.get(key);
      if (row) next.set(key, { ...row, ...patch });
      return next;
    });
  }

  async function saveRow(key: number) {
    const row = evalRows.get(key);
    if (!row || !result?.metrics?.id || !row.testName.trim()) return;

    patchRow(key, { saving: true });
    try {
      await upsertTestResult(
        result.metrics.id,
        row.testName.trim(),
        row.category || null,
        row.passed,
        row.savedId,
      );
      patchRow(key, { saving: false });
    } catch {
      patchRow(key, { saving: false });
    }
  }

  async function removeRow(key: number) {
    const row = evalRows.get(key);
    if (row?.savedId) {
      await deleteTestResult(row.savedId);
    }
    setEvalRows((prev) => {
      const next = new Map(prev);
      next.delete(key);
      return next;
    });
  }

  const runId = result?.metrics?.id as number | undefined;

  return (
    <div className="mb-12 bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] -ml-32 -mt-32 pointer-events-none" />

      <h2 className="text-xl font-semibold mb-6 text-zinc-200 relative z-10">Run Inference</h2>

      <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="block text-sm font-medium text-zinc-400 mb-2">Model</label>
            <select
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none appearance-none"
              required
            >
              <option value="" disabled>Select a model</option>
              {models.map((m) => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-zinc-400 mb-2">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your prompt here..."
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none min-h-[120px] resize-y"
              required
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!isMounted || isLoading || !modelName || !prompt}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 px-6 rounded-lg transition-colors shadow-lg shadow-emerald-500/20"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            <span>{isLoading ? "Running..." : "Run & Save Metrics"}</span>
          </button>
        </div>
      </form>

      {result && (
        <div className={`mt-6 p-6 rounded-xl border ${result.success ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"} relative z-10`}>
          <div className="flex items-start space-x-3 mb-4">
            {result.success ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
            )}
            <div>
              <h3 className={`font-medium ${result.success ? "text-emerald-400" : "text-red-400"}`}>
                {result.success ? "Inference Complete" : "Inference Failed"}
              </h3>
              {result.error && <p className="text-red-300 text-sm mt-1">{result.error}</p>}
            </div>
          </div>

          {result.success && result.responseText && (
            <div className="space-y-5">
              {/* Response text */}
              <div>
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Response</h4>
                <div className="bg-black/40 border border-white/5 rounded-lg p-4 text-sm text-zinc-300 whitespace-pre-wrap">
                  {result.responseText}
                </div>
              </div>

              {/* Perf metrics */}
              {result.metrics && (
                <div>
                  <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Saved Metrics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white/5 rounded-lg p-3">
                      <div className="text-xs text-zinc-400">Tokens/Sec</div>
                      <div className="font-mono text-emerald-400">{result.metrics.tokensPerSec}</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <div className="text-xs text-zinc-400">TTFT</div>
                      <div className="font-mono text-emerald-400">{result.metrics.ttft}s</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <div className="text-xs text-zinc-400">Prompt Tokens</div>
                      <div className="font-mono text-zinc-300">{result.metrics.promptTokens}</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <div className="text-xs text-zinc-400">Output Tokens</div>
                      <div className="font-mono text-zinc-300">{result.metrics.outputTokens}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Manual Evaluation ── */}
              {runId && (
                <EvaluationPanel
                  runId={runId}
                  evalRows={evalRows}
                  onAddRow={addRow}
                  onPatchRow={patchRow}
                  onSaveRow={saveRow}
                  onRemoveRow={removeRow}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
