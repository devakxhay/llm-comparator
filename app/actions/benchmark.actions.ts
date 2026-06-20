'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { findOrCreateModel } from '@/lib/db/models.repository'
import { deleteRun } from '@/lib/db/benchmark-runs.repository'
import type { ModelConfig } from '@/lib/types'

// ── Helpers ──────────────────────────────────────────────────────────────────

function parseModelConfigFromForm(formData: FormData): ModelConfig {
  const isQuantized = formData.get('isQuantized') === 'on';
  const gpuLayers = parseInt(formData.get('gpuLayers') as string);
  const cpuLayers = parseInt(formData.get('cpuLayers') as string);
  const memoryUsage = parseFloat(formData.get('memoryUsage') as string);

  return {
    name: formData.get('modelName') as string,
    isQuantized,
    quantizationType: (formData.get('quantizationType') as string) || null,
    hasOffloadedToCPU: formData.get('hasOffloadedToCPU') === 'on',
    gpuLayers: isNaN(gpuLayers) ? null : gpuLayers,
    cpuLayers: isNaN(cpuLayers) ? null : cpuLayers,
    memoryUsage: isNaN(memoryUsage) ? 0 : memoryUsage,
  };
}

function parseRunMetricsFromForm(formData: FormData) {
  const tokensPerSec = parseFloat(formData.get('tokensPerSec') as string);
  const ttft = parseFloat(formData.get('ttft') as string);
  const promptTokens = parseInt(formData.get('promptTokens') as string);
  const outputTokens = parseInt(formData.get('outputTokens') as string);

  return {
    sessionId: (formData.get('sessionId') as string) || 'gtx1650-session',
    tokensPerSec: isNaN(tokensPerSec) ? 0 : tokensPerSec,
    ttft: isNaN(ttft) ? 0 : ttft,
    promptTokens: isNaN(promptTokens) ? 0 : promptTokens,
    outputTokens: isNaN(outputTokens) ? 0 : outputTokens,
  };
}

function revalidateAll() {
  revalidatePath('/admin');
  revalidatePath('/');
}

// ── Actions ──────────────────────────────────────────────────────────────────

export async function addBenchmarkRun(formData: FormData) {
  const modelConfig = parseModelConfigFromForm(formData);
  const metrics = parseRunMetricsFromForm(formData);
  const model = await findOrCreateModel(modelConfig);

  // Parse inline test results from form
  const testResults: any[] = [];
  for (const [key, value] of Array.from(formData.entries())) {
    const match = key.match(/^tests\[(\d+)\]\[(\w+)\]$/);
    if (match) {
      const index = parseInt(match[1]);
      const field = match[2];
      if (!testResults[index]) testResults[index] = {};
      testResults[index][field] = value;
    }
  }

  const parsedTests = testResults.filter(Boolean).map((t) => ({
    testName: t.testName,
    category: t.category || 'reasoning',
    score: t.score ? parseFloat(t.score) : null,
    passed: t.passed === 'on',
  }));

  await prisma.benchmarkRun.create({
    data: {
      ...metrics,
      modelId: model.id,
      testResults: { create: parsedTests },
    },
  });

  revalidateAll();
}

export async function deleteBenchmarkRun(id: number) {
  await deleteRun(id);
  revalidateAll();
}

export async function updateBenchmarkRun(id: number, formData: FormData) {
  const modelConfig = parseModelConfigFromForm(formData);
  const metrics = parseRunMetricsFromForm(formData);
  const model = await findOrCreateModel(modelConfig);

  const testRows: {
    id: number | string;
    testName: string;
    category: string;
    passed: boolean;
    score: string;
    isNew?: boolean;
  }[] = JSON.parse((formData.get('testRows') as string) || '[]');

  const deletedTestIds: number[] = JSON.parse(
    (formData.get('deletedTestIds') as string) || '[]'
  );

  await prisma.$transaction([
    // 1. delete removed tests
    ...(deletedTestIds.length > 0
      ? [prisma.testResult.deleteMany({ where: { id: { in: deletedTestIds } } })]
      : []),

    // 2. update existing tests
    ...testRows
      .filter((t) => !t.isNew)
      .map((t) =>
        prisma.testResult.update({
          where: { id: t.id as number },
          data: {
            testName: t.testName,
            category: t.category || null,
            passed: t.passed,
            score: t.score !== '' ? parseFloat(t.score) : null,
          },
        })
      ),

    // 3. create new tests
    ...testRows
      .filter((t) => t.isNew)
      .map((t) =>
        prisma.testResult.create({
          data: {
            benchmarkRunId: id,
            testName: t.testName,
            category: t.category || null,
            passed: t.passed,
            score: t.score !== '' ? parseFloat(t.score) : null,
          },
        })
      ),

    // 4. update the run itself
    prisma.benchmarkRun.update({
      where: { id },
      data: { ...metrics, modelId: model.id },
    }),
  ]);

  revalidateAll();
}

export async function upsertTestResult(
  runId: number,
  testName: string,
  category: string | null,
  passed: boolean,
  existingId?: number
) {
  if (existingId) {
    await prisma.testResult.update({
      where: { id: existingId },
      data: { testName, category: category || null, passed },
    });
  } else {
    await prisma.testResult.create({
      data: {
        benchmarkRunId: runId,
        testName,
        category: category || null,
        passed,
      },
    });
  }

  revalidateAll();
}

export async function deleteTestResult(id: number) {
  await prisma.testResult.delete({ where: { id } });
  revalidateAll();
}
