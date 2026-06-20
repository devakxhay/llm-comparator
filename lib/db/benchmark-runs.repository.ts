import prisma from "@/lib/prisma";
import type { RunWithTests } from "@/lib/types";

/**
 * Fetch all benchmark runs with their test results and model info.
 * Used by Dashboard and Admin pages.
 */
export async function getAllRunsWithDetails(): Promise<RunWithTests[]> {
  return prisma.benchmarkRun.findMany({
    orderBy: { createdAt: "desc" },
    include: { testResults: true, model: true },
  });
}

/**
 * Fetch test suite runs (sessions starting with "Manual Test -").
 * Test results are ordered by id to maintain consistent test ordering.
 */
export async function getTestSuiteRuns(): Promise<RunWithTests[]> {
  return prisma.benchmarkRun.findMany({
    where: { sessionId: { startsWith: "Manual Test -" } },
    include: {
      testResults: { orderBy: { id: "asc" } },
      model: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Delete a benchmark run and cascade-delete its test results.
 */
export async function deleteRun(id: number) {
  await prisma.testResult.deleteMany({ where: { benchmarkRunId: id } });
  await prisma.benchmarkRun.delete({ where: { id } });
}

/**
 * Update aggregate performance metrics on a benchmark run.
 */
export async function updateRunMetrics(
  id: number,
  data: {
    tokensPerSec: number;
    ttft: number;
    promptTokens: number;
    outputTokens: number;
  }
) {
  return prisma.benchmarkRun.update({ where: { id }, data });
}
