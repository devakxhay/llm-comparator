"use client";

import { Cpu, Loader2, Plus, Trash2 } from "lucide-react";

interface TestSuiteControlPanelProps {
  models: { name: string }[];
  selectedModel: string;
  onModelChange: (model: string) => void;
  runs: { id: number; sessionId: string }[];
  selectedRunId: number | null;
  onRunChange: (id: number | null) => void;
  onStartNewRun: () => void;
  onDeleteRun: (id: number) => void;
  isInitializing: boolean;
  hasActiveRun: boolean;
  activeRunId?: number;
}

export default function TestSuiteControlPanel({
  models,
  selectedModel,
  onModelChange,
  runs,
  selectedRunId,
  onRunChange,
  onStartNewRun,
  onDeleteRun,
  isInitializing,
  hasActiveRun,
  activeRunId,
}: TestSuiteControlPanelProps) {
  return (
    <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-[2rem] p-6 backdrop-blur-md relative overflow-hidden flex flex-col justify-between min-h-[220px]">
      <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-[50px] -ml-16 -mt-16 pointer-events-none" />

      <div className="relative z-10 space-y-4">
        <h3 className="text-sm font-semibold tracking-wider uppercase text-zinc-400 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-400" />
          Configure Test Suite
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Select Model */}
          <div>
            <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase">
              Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => onModelChange(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer"
            >
              {models.length === 0 ? (
                <option value="" disabled>
                  No models available in Ollama
                </option>
              ) : (
                models.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Load Previous Sessions */}
          <div>
            <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase">
              Saved Run Sessions
            </label>
            <select
              value={selectedRunId || ""}
              onChange={(e) =>
                onRunChange(e.target.value ? Number(e.target.value) : null)
              }
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer text-violet-300 font-medium"
            >
              <option value="" disabled>
                Select a run session...
              </option>
              {runs.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.sessionId}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="relative z-10 pt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={onStartNewRun}
          disabled={isInitializing || !selectedModel || models.length === 0}
          className="flex-1 min-w-[200px] flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/20"
        >
          {isInitializing ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Plus className="w-5 h-5 animate-pulse" />
          )}
          <span>Initialize 13-Test Suite</span>
        </button>

        {hasActiveRun && activeRunId && (
          <button
            onClick={() => onDeleteRun(activeRunId)}
            title="Delete Session"
            className="w-12 h-12 flex items-center justify-center bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 rounded-xl transition-all duration-300 shadow-inner"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
