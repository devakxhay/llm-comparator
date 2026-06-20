"use client";

import { ShieldAlert, Play, Loader2 } from "lucide-react";

interface EmptySessionStateProps {
  onStartNewRun: () => void;
  isInitializing: boolean;
  selectedModel: string;
  hasModels: boolean;
}

export default function EmptySessionState({
  onStartNewRun,
  isInitializing,
  selectedModel,
  hasModels,
}: EmptySessionStateProps) {
  return (
    <div className="max-w-xl mx-auto text-center py-24 bg-white/5 backdrop-blur-md rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="relative z-10 px-8">
        <ShieldAlert className="w-16 h-16 text-indigo-400/80 mx-auto mb-6 animate-bounce" />
        <h3 className="text-2xl font-bold text-zinc-200 mb-3">
          No Active Test Suite Session
        </h3>
        <p className="text-zinc-500 text-sm max-w-md mx-auto leading-relaxed mb-8">
          Initialize a new test suite session by selecting an Ollama model in
          the configurator, or choose a previously saved run to manually review
          it!
        </p>

        <button
          onClick={onStartNewRun}
          disabled={isInitializing || !selectedModel || !hasModels}
          className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white font-medium py-3 px-8 rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/25 text-sm"
        >
          {isInitializing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          <span>Start 13-Test Suite Now</span>
        </button>
      </div>
    </div>
  );
}
