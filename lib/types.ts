import { BenchmarkRun, TestResult, Model } from "@prisma/client";

// ── Ollama ────────────────────────────────────────────────────────────────────
export interface LlmModel {
  name: string;
}

// ── Composite Prisma types ────────────────────────────────────────────────────
export type RunWithTests = BenchmarkRun & {
  testResults: TestResult[];
  model: Model;
};

// Alias used by the charts layer
export type BenchmarkRunWithResults = RunWithTests;

// ── Test-row editing (shared by AdminTable, AddRunForm, EvaluationPanel) ─────
export interface TestRow {
  id: number | string; // string = unsaved (e.g. "new-1")
  testName: string;
  category: string;
  passed: boolean;
  score: string;
  isNew?: boolean;
}

// ── Evaluation row (InferenceUI manual evaluation) ───────────────────────────
export interface EvalRow {
  /** undefined = not yet saved to DB; number = saved TestResult.id */
  savedId?: number;
  testName: string;
  category: string;
  passed: boolean;
  /** true while the upsert call is in-flight */
  saving?: boolean;
}

// ── Model configuration for find-or-create ───────────────────────────────────
export interface ModelConfig {
  name: string;
  isQuantized: boolean;
  quantizationType: string | null;
  hasOffloadedToCPU: boolean;
  gpuLayers: number | null;
  cpuLayers: number | null;
  memoryUsage: number;
}
