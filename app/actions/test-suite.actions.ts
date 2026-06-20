'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { findOrCreateModel, defaultModelConfig } from '@/lib/db/models.repository'
import { getTestResultsForRun } from '@/lib/db/test-results.repository'
import { generateCompletion, extractMetrics } from '@/lib/services/ollama.service'
import { DEFAULT_TEST_SUITE } from '@/lib/constants/test-suite-definitions'

function revalidateAll() {
  revalidatePath('/test-suite');
  revalidatePath('/admin');
  revalidatePath('/');
}

/**
 * Initialize a new 13-test suite session for the given model.
 */
export async function startTestSuiteRun(modelName: string) {
  const model = await findOrCreateModel(defaultModelConfig(modelName));

  const dateStr = new Date().toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const run = await prisma.benchmarkRun.create({
    data: {
      sessionId: `Manual Test - ${modelName} - ${dateStr}`,
      modelId: model.id,
      tokensPerSec: 0,
      ttft: 0,
      promptTokens: 0,
      outputTokens: 0,
      testResults: {
        create: DEFAULT_TEST_SUITE.map((t) => ({
          testName: t.testName,
          category: t.category,
          passed: false,
          prompt: t.prompt,
          expectedResult: t.expectedResult,
          actualResponse: null,
          durationMs: null,
          score: null,
        })),
      },
    },
    include: { testResults: true, model: true },
  });

  revalidateAll();
  return run;
}

/**
 * Execute a single test via Ollama and save the response + metrics.
 */
export async function runTestSuiteInference(
  modelName: string,
  testRunId: number,
  testResultId: number,
  prompt: string
) {
  try {
    const startTime = Date.now();
    const data = await generateCompletion(modelName, prompt, { keepAlive: 0 });
    const durationMs = Date.now() - startTime;
    const metrics = extractMetrics(data);

    // 1. Update this TestResult
    const updatedTest = await prisma.testResult.update({
      where: { id: testResultId },
      data: { actualResponse: data.response, durationMs },
    });

    // 2. Fetch sibling test results to calculate aggregates
    const siblingTests = await getTestResultsForRun(testRunId);
    const completedTests = siblingTests.filter((t) => t.actualResponse !== null);

    const parentRun = await prisma.benchmarkRun.findUnique({
      where: { id: testRunId },
    });

    if (parentRun) {
      let newTokensPerSec = parentRun.tokensPerSec;
      let newTtft = parentRun.ttft;

      if (metrics.tokensPerSec > 0) {
        newTokensPerSec =
          parentRun.tokensPerSec === 0
            ? metrics.tokensPerSec
            : (parentRun.tokensPerSec * (completedTests.length - 1) +
                metrics.tokensPerSec) /
              completedTests.length;
      }
      if (metrics.ttft > 0) {
        newTtft =
          parentRun.ttft === 0
            ? metrics.ttft
            : (parentRun.ttft * (completedTests.length - 1) + metrics.ttft) /
              completedTests.length;
      }

      await prisma.benchmarkRun.update({
        where: { id: testRunId },
        data: {
          tokensPerSec: parseFloat(newTokensPerSec.toFixed(2)),
          ttft: parseFloat(newTtft.toFixed(2)),
          promptTokens: parentRun.promptTokens + metrics.promptTokens,
          outputTokens: parentRun.outputTokens + metrics.outputTokens,
        },
      });
    }

    revalidateAll();

    return {
      success: true,
      testResult: updatedTest,
      tokensPerSec: metrics.tokensPerSec,
      ttft: metrics.ttft,
    };
  } catch (error: any) {
    console.error('runTestSuiteInference error:', error);
    return {
      success: false,
      error: error.message || String(error),
    };
  }
}

/**
 * Toggle manual pass/fail status on a test result.
 */
export async function updateManualTestStatus(testResultId: number, passed: boolean) {
  const updated = await prisma.testResult.update({
    where: { id: testResultId },
    data: { passed },
  });

  revalidateAll();
  return updated;
}
