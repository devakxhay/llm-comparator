// lib/benchmark-ranking.ts

import { BenchmarkRun, TestResult, Model } from "@prisma/client";

export type RunWithTests = BenchmarkRun & { testResults: TestResult[]; model: Model };

export interface RankedRun extends RunWithTests {
  score: number;              // 0–1 composite
  testPassRate: number;       // 0–1 raw pass rate
  weightedPassRate: number;   // 0–1 category-weighted pass rate
  rank: number;               // 1 = winner
  disqualified: boolean;
}

export interface RankingWeights {
  tokensPerSec: number;
  ttft: number;
  memoryUsage: number;
  testPassRate: number;
}

export const WEIGHT_PRESETS: Record<string, RankingWeights> = {
  accuracySpeed: { tokensPerSec: 0.30, ttft: 0.15, memoryUsage: 0.05, testPassRate: 0.50 },
  balanced: { tokensPerSec: 0.35, ttft: 0.20, memoryUsage: 0.15, testPassRate: 0.30 },
  speed: { tokensPerSec: 0.50, ttft: 0.25, memoryUsage: 0.10, testPassRate: 0.15 },
  quality: { tokensPerSec: 0.15, ttft: 0.10, memoryUsage: 0.10, testPassRate: 0.65 },
  lowVram: { tokensPerSec: 0.20, ttft: 0.15, memoryUsage: 0.45, testPassRate: 0.20 },
};

// Higher = penalised more for failing tests in that category
export const CATEGORY_WEIGHTS: Record<string, number> = {
  coding: 1.4,
  math: 1.3,
  reasoning: 1.2,
  language: 1.1,
  knowledge: 1.1,
  general: 1.0,
  // fallback for anything else
  other: 1.0,
};

function normalise(value: number, min: number, max: number, higherIsBetter: boolean) {
  if (max === min) return 1;
  const norm = (value - min) / (max - min);
  return higherIsBetter ? norm : 1 - norm;
}

function calcWeightedPassRate(testResults: TestResult[]): number {
  if (testResults.length === 0) return 0;

  let weightedPassed = 0;
  let weightedTotal = 0;

  for (const t of testResults) {
    const w = CATEGORY_WEIGHTS[t.category ?? "other"] ?? 1.0;
    weightedTotal += w;
    if (t.passed) weightedPassed += w;
  }

  return weightedTotal === 0 ? 0 : weightedPassed / weightedTotal;
}

export function rankRuns(
  runs: RunWithTests[],
  weights: RankingWeights = WEIGHT_PRESETS.accuracySpeed,
  minPassRate = 0.3  // must pass at least 30% of weighted tests to qualify
): RankedRun[] {
  if (runs.length === 0) return [];

  const MEMORY_CEILING_MB = 8192; // 8GB fixed ceiling for absolute memory scaling

  // 1. Calculate raw and weighted pass rates for all runs
  const withRates = runs.map(r => ({
    ...r,
    testPassRate: r.testResults.length > 0
      ? r.testResults.filter(t => t.passed).length / r.testResults.length
      : 0,
    weightedPassRate: calcWeightedPassRate(r.testResults),
  }));

  // 2. Calculate global normalization bounds over ALL runs (qualified + disqualified)
  // to ensure consistency and prevent single-item group anomalies
  const globalTps = {
    min: Math.min(...withRates.map(r => r.tokensPerSec)),
    max: Math.max(...withRates.map(r => r.tokensPerSec)),
  };
  const globalTtft = {
    min: Math.min(...withRates.map(r => r.ttft)),
    max: Math.max(...withRates.map(r => r.ttft)),
  };

  // 3. Score all runs using global bounds and absolute scaling
  const scored = withRates.map(r => {
    const normTps = normalise(r.tokensPerSec, globalTps.min, globalTps.max, true);
    const normTtft = normalise(r.ttft, globalTtft.min, globalTtft.max, false);
    
    // Absolute normalization for memory usage against 8GB ceiling
    const normMem = Math.max(0, 1 - (r.model.memoryUsage / MEMORY_CEILING_MB));
    
    // Absolute normalization for quality/pass rate directly (ranges 0 to 1)
    const normTpr = r.weightedPassRate;

    let score =
      normTps * weights.tokensPerSec +
      normTtft * weights.ttft +
      normMem * weights.memoryUsage +
      normTpr * weights.testPassRate;

    // Apply accuracy bonus for perfect runs (100% pass rate)
    if (r.testResults.length > 0 && r.testPassRate === 1.0) {
      score += 0.05; // 5% bonus for 100% correctness
    }
    score = Math.min(1.0, score);

    return {
      ...r,
      score,
    };
  });

  // 4. Split into qualified and disqualified groups based on weighted pass rate threshold
  const qualified = scored.filter(r => r.testResults.length === 0 || r.weightedPassRate >= minPassRate);
  const disqualified = scored.filter(r => r.testResults.length > 0 && r.weightedPassRate < minPassRate);

  const sortScored = (group: typeof scored) =>
    group.sort((a, b) => {
      const diff = b.score - a.score;
      if (Math.abs(diff) < 0.03) return b.tokensPerSec - a.tokensPerSec;
      return diff;
    });

  const rankedQualified = sortScored(qualified);
  const rankedDisqualified = sortScored(disqualified);

  const disqualifiedIds = new Set(disqualified.map(d => d.id));

  return [...rankedQualified, ...rankedDisqualified].map((r, i) => ({
    ...r,
    rank: i + 1,
    disqualified: disqualifiedIds.has(r.id),
  }));
}