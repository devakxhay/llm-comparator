'use server'

import prisma from '@/lib/prisma';
import { randomUUID } from 'node:crypto';
import { findOrCreateModel, defaultModelConfig } from '@/lib/db/models.repository';
import { generateCompletion, extractMetrics, listModels } from '@/lib/services/ollama.service';
import type { LlmModel } from '@/lib/types';

/**
 * Fetch available model names from the local Ollama instance.
 */
export async function getModelsName(): Promise<LlmModel[]> {
  return listModels();
}

/**
 * Run inference against Ollama and automatically save the benchmark run.
 */
export async function runInference(modelName: string, prompt: string) {
  try {
    const data = await generateCompletion(modelName, prompt);
    const metrics = extractMetrics(data);

    const model = await findOrCreateModel(defaultModelConfig(modelName));

    const savedRun = await prisma.benchmarkRun.create({
      data: {
        sessionId: randomUUID().toString(),
        modelId: model.id,
        tokensPerSec: metrics.tokensPerSec,
        ttft: metrics.ttft,
        promptTokens: metrics.promptTokens,
        outputTokens: metrics.outputTokens,
        testResults: { create: [] },
      },
    });

    return {
      success: true,
      responseText: data.response,
      metrics: savedRun,
    };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}