"use client";

import { useTestSuiteRunner } from "@/hooks/useTestSuiteRunner";
import TestSuiteControlPanel from "@/components/test-suite/TestSuiteControlPanel";
import SessionMetrics from "@/components/test-suite/SessionMetrics";
import BatchControls from "@/components/test-suite/BatchControls";
import TestCard from "@/components/test-suite/TestCard";
import EmptySessionState from "@/components/test-suite/EmptySessionState";

interface TestSuiteClientProps {
  models: { name: string }[];
  initialRuns: any[];
}

export default function TestSuiteClient({
  models,
  initialRuns,
}: TestSuiteClientProps) {
  const runner = useTestSuiteRunner({ models, initialRuns });

  return (
    <div className="space-y-8">
      {/* ── TOP CONTROL PANEL ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TestSuiteControlPanel
          models={models}
          selectedModel={runner.selectedModel}
          onModelChange={runner.setSelectedModel}
          runs={runner.runs}
          selectedRunId={runner.selectedRunId}
          onRunChange={runner.setSelectedRunId}
          onStartNewRun={runner.handleStartNewRun}
          onDeleteRun={runner.handleDeleteRun}
          isInitializing={runner.isInitializing}
          hasActiveRun={!!runner.activeRun}
          activeRunId={runner.activeRun?.id}
        />

        {runner.activeRun ? (
          <SessionMetrics
            completedTests={runner.completedTests}
            totalTests={runner.totalTests}
            passedTests={runner.passedTests}
            passRate={runner.passRate}
            tokensPerSec={runner.activeRun.tokensPerSec}
            ttft={runner.activeRun.ttft}
          />
        ) : (
          <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6 backdrop-blur-md relative overflow-hidden flex flex-col justify-between min-h-[220px]">
            <div className="relative z-10 text-center py-10 text-zinc-600 italic text-xs">
              No active session loaded. Click &quot;Initialize&quot; or select a
              previous run from the list.
            </div>
          </div>
        )}
      </div>

      {/* ── BATCH CONTROLS ── */}
      {runner.activeRun && (
        <BatchControls
          onRunAll={runner.handleRunAllRemaining}
          onBulkPass={() => runner.handleBulkGrade(true)}
          onBulkFail={() => runner.handleBulkGrade(false)}
          remainingTests={runner.totalTests - runner.completedTests}
          completedTests={runner.completedTests}
          queueRunning={runner.queueRunning}
          runningTestId={runner.runningTestId}
          bulkActionLoading={runner.bulkActionLoading}
        />
      )}

      {/* ── TEST EVALUATION MATRIX ── */}
      {runner.activeRun ? (
        <div className="border border-white/10 rounded-[2.5rem] bg-white/[0.02] backdrop-blur-xl overflow-hidden shadow-2xl">
          <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 rounded-full bg-violet-500 animate-pulse" />
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                Interactive Test Evaluation Matrix
              </span>
            </div>
            <span className="text-zinc-500 text-[11px] font-mono">
              Model Target:{" "}
              <strong className="text-zinc-200">
                {runner.activeRun.model.name}
              </strong>
            </span>
          </div>

          <div className="divide-y divide-white/5">
            {runner.activeRun.testResults.map((test: any, index: number) => (
              <TestCard
                key={test.id}
                test={test}
                index={index}
                isRunning={runner.runningTestId === test.id}
                runningTestId={runner.runningTestId}
                queueRunning={runner.queueRunning}
                onRunTest={runner.handleRunTest}
                onGradeTest={runner.handleGradeTest}
              />
            ))}
          </div>
        </div>
      ) : (
        <EmptySessionState
          onStartNewRun={runner.handleStartNewRun}
          isInitializing={runner.isInitializing}
          selectedModel={runner.selectedModel}
          hasModels={models.length > 0}
        />
      )}
    </div>
  );
}
