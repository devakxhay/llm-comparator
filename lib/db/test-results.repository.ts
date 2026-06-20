import prisma from "@/lib/prisma";

/**
 * Create or update a test result record.
 */
export async function upsertTestResult(
  runId: number,
  testName: string,
  category: string | null,
  passed: boolean,
  existingId?: number
) {
  if (existingId) {
    return prisma.testResult.update({
      where: { id: existingId },
      data: { testName, category: category || null, passed },
    });
  }
  return prisma.testResult.create({
    data: {
      benchmarkRunId: runId,
      testName,
      category: category || null,
      passed,
    },
  });
}

/**
 * Delete a single test result.
 */
export async function deleteTestResult(id: number) {
  return prisma.testResult.delete({ where: { id } });
}

/**
 * Update the pass/fail status of a test result.
 */
export async function updatePassStatus(id: number, passed: boolean) {
  return prisma.testResult.update({
    where: { id },
    data: { passed },
  });
}

/**
 * Get all test results for a given benchmark run.
 */
export async function getTestResultsForRun(benchmarkRunId: number) {
  return prisma.testResult.findMany({ where: { benchmarkRunId } });
}
