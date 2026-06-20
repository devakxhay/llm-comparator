import { useState, useEffect, useCallback } from "react";
import {
  startTestSuiteRun,
  runTestSuiteInference,
  updateManualTestStatus,
} from "@/app/actions/test-suite.actions";
import { deleteBenchmarkRun } from "@/app/actions/benchmark.actions";

// ── Local types (mirror of server types for client state) ────────────────────

interface TestResult {
  id: number;
  testName: string;
  category: string | null;
  passed: boolean;
  score: number | null;
  durationMs: number | null;
  prompt: string | null;
  expectedResult: string | null;
  actualResponse: string | null;
  createdAt?: Date;
}

interface Model {
  id: number;
  name: string;
  memoryUsage: number;
}

interface BenchmarkRun {
  id: number;
  sessionId: string;
  tokensPerSec: number;
  ttft: number;
  promptTokens: number;
  outputTokens: number;
  createdAt: Date;
  model: Model;
  testResults: TestResult[];
}

interface UseTestSuiteRunnerOptions {
  models: { name: string }[];
  initialRuns: any[];
}

/**
 * Encapsulates the complex test suite state machine.
 * Manages: runs list, selected run, running/queue state, grading.
 */
export function useTestSuiteRunner({ models, initialRuns }: UseTestSuiteRunnerOptions) {
  const [runs, setRuns] = useState<BenchmarkRun[]>(initialRuns as any[]);
  const [selectedModel, setSelectedModel] = useState(models[0]?.name || "");
  const [selectedRunId, setSelectedRunId] = useState<number | null>(null);
  const [runningTestId, setRunningTestId] = useState<number | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [queueRunning, setQueueRunning] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // Auto-select the most recent run on mount
  useEffect(() => {
    if (runs.length > 0 && selectedRunId === null) {
      setSelectedRunId(runs[0].id);
    }
  }, [runs, selectedRunId]);

  const activeRun = runs.find((r) => r.id === selectedRunId);

  // ── Local state helpers ──────────────────────────────────────────────────

  const updateLocalTest = useCallback(
    (testId: number, patches: Partial<TestResult>) => {
      setRuns((prevRuns) =>
        prevRuns.map((r) => {
          if (r.id !== selectedRunId) return r;
          return {
            ...r,
            testResults: r.testResults.map((t) =>
              t.id === testId ? { ...t, ...patches } : t
            ),
          };
        })
      );
    },
    [selectedRunId]
  );

  const updateParentRunMetrics = useCallback(
    (latestToks: number, latestTtft: number) => {
      setRuns((prevRuns) =>
        prevRuns.map((r) => {
          if (r.id !== selectedRunId) return r;
          const siblingCompleted = r.testResults.filter(
            (t) => t.actualResponse !== null
          );
          const count = siblingCompleted.length;

          let updatedToks = r.tokensPerSec;
          let updatedTtft = r.ttft;

          if (latestToks > 0) {
            updatedToks =
              r.tokensPerSec === 0
                ? latestToks
                : (r.tokensPerSec * (count - 1) + latestToks) / count;
          }
          if (latestTtft > 0) {
            updatedTtft =
              r.ttft === 0
                ? latestTtft
                : (r.ttft * (count - 1) + latestTtft) / count;
          }

          return {
            ...r,
            tokensPerSec: parseFloat(updatedToks.toFixed(2)),
            ttft: parseFloat(updatedTtft.toFixed(2)),
          };
        })
      );
    },
    [selectedRunId]
  );

  // ── Actions ──────────────────────────────────────────────────────────────

  const handleStartNewRun = useCallback(async () => {
    if (!selectedModel) return;
    setIsInitializing(true);
    try {
      const newRun = await startTestSuiteRun(selectedModel);
      setRuns((prev) => [newRun as any, ...prev]);
      setSelectedRunId(newRun.id);
    } catch (err) {
      alert("Failed to initialize test suite: " + err);
    } finally {
      setIsInitializing(false);
    }
  }, [selectedModel]);

  const handleDeleteRun = useCallback(
    async (runId: number) => {
      if (
        !confirm(
          "Are you sure you want to delete this entire test suite session? This will wipe all saved outputs!"
        )
      )
        return;
      try {
        await deleteBenchmarkRun(runId);
        setRuns((prev) => prev.filter((r) => r.id !== runId));
        if (selectedRunId === runId) {
          const remaining = runs.filter((r) => r.id !== runId);
          setSelectedRunId(remaining.length > 0 ? remaining[0].id : null);
        }
      } catch (err) {
        alert("Failed to delete session: " + err);
      }
    },
    [selectedRunId, runs]
  );

  const handleRunTest = useCallback(
    async (test: TestResult) => {
      if (!activeRun || runningTestId !== null) return;
      setRunningTestId(test.id);

      updateLocalTest(test.id, {
        actualResponse: "[ Running Ollama inference. Please wait... ]",
        durationMs: null,
      });

      try {
        const res = await runTestSuiteInference(
          activeRun.model.name,
          activeRun.id,
          test.id,
          test.prompt || ""
        );

        if (res.success && res.testResult) {
          updateLocalTest(test.id, {
            actualResponse: res.testResult.actualResponse,
            durationMs: res.testResult.durationMs,
          });
          updateParentRunMetrics(res.tokensPerSec!, res.ttft!);
        } else {
          updateLocalTest(test.id, {
            actualResponse: `[ Error running inference: ${res.error || "Ollama offline or model missing"} ]`,
            durationMs: null,
          });
        }
      } catch (err: any) {
        updateLocalTest(test.id, {
          actualResponse: `[ Exception: ${err.message || String(err)} ]`,
          durationMs: null,
        });
      } finally {
        setRunningTestId(null);
      }
    },
    [activeRun, runningTestId, updateLocalTest, updateParentRunMetrics]
  );

  const handleRunAllRemaining = useCallback(async () => {
    if (!activeRun || queueRunning || runningTestId !== null) return;
    const pendingTests = activeRun.testResults.filter(
      (t) => t.actualResponse === null
    );

    if (pendingTests.length === 0) {
      alert("All 13 tests have already been executed for this session!");
      return;
    }

    setQueueRunning(true);
    for (const test of pendingTests) {
      setRunningTestId(test.id);
      updateLocalTest(test.id, {
        actualResponse: "[ Running Ollama inference in queue... ]",
        durationMs: null,
      });

      try {
        const res = await runTestSuiteInference(
          activeRun.model.name,
          activeRun.id,
          test.id,
          test.prompt || ""
        );

        if (res.success && res.testResult) {
          updateLocalTest(test.id, {
            actualResponse: res.testResult.actualResponse,
            durationMs: res.testResult.durationMs,
          });
          updateParentRunMetrics(res.tokensPerSec!, res.ttft!);
        } else {
          updateLocalTest(test.id, {
            actualResponse: `[ Error: ${res.error || "Execution failed"} ]`,
            durationMs: null,
          });
        }
      } catch (err: any) {
        updateLocalTest(test.id, {
          actualResponse: `[ Exception: ${err.message || String(err)} ]`,
          durationMs: null,
        });
      }
    }
    setRunningTestId(null);
    setQueueRunning(false);
  }, [activeRun, queueRunning, runningTestId, updateLocalTest, updateParentRunMetrics]);

  const handleGradeTest = useCallback(
    async (testId: number, passed: boolean) => {
      if (!activeRun) return;
      updateLocalTest(testId, { passed });
      try {
        await updateManualTestStatus(testId, passed);
      } catch (err) {
        console.error("Failed to grade test:", err);
        updateLocalTest(testId, { passed: !passed });
      }
    },
    [activeRun, updateLocalTest]
  );

  const handleBulkGrade = useCallback(
    async (passed: boolean) => {
      if (!activeRun || bulkActionLoading) return;
      const completedTests = activeRun.testResults.filter(
        (t) => t.actualResponse !== null
      );
      if (completedTests.length === 0) {
        alert("Run some tests first before grading them!");
        return;
      }

      setBulkActionLoading(true);
      try {
        await Promise.all(
          completedTests.map((t) => {
            updateLocalTest(t.id, { passed });
            return updateManualTestStatus(t.id, passed);
          })
        );
      } catch (err) {
        alert("Error during bulk grading: " + err);
      } finally {
        setBulkActionLoading(false);
      }
    },
    [activeRun, bulkActionLoading, updateLocalTest]
  );

  // ── Computed stats ───────────────────────────────────────────────────────

  const totalTests = activeRun?.testResults.length || 0;
  const completedTests =
    activeRun?.testResults.filter((t) => t.actualResponse !== null).length || 0;
  const passedTests =
    activeRun?.testResults.filter(
      (t) => t.actualResponse !== null && t.passed
    ).length || 0;
  const passRate =
    completedTests > 0 ? Math.round((passedTests / completedTests) * 100) : 0;

  return {
    // State
    runs,
    selectedModel,
    setSelectedModel,
    selectedRunId,
    setSelectedRunId,
    activeRun,
    runningTestId,
    isInitializing,
    queueRunning,
    bulkActionLoading,

    // Computed
    totalTests,
    completedTests,
    passedTests,
    passRate,

    // Actions
    handleStartNewRun,
    handleDeleteRun,
    handleRunTest,
    handleRunAllRemaining,
    handleGradeTest,
    handleBulkGrade,
  };
}
