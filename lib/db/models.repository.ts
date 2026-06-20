import prisma from "@/lib/prisma";
import type { ModelConfig } from "@/lib/types";

/**
 * Find an existing Model record matching the exact configuration,
 * or create one if it doesn't exist.
 *
 * Previously duplicated in:
 * - addBenchmarkRun
 * - updateBenchmarkRun
 * - ollama.api.ts → runInference
 * - benchmark.actions.ts → startTestSuiteRun
 */
export async function findOrCreateModel(config: ModelConfig) {
  const where = {
    name: config.name,
    isQuantized: config.isQuantized,
    quantizationType: config.quantizationType,
    hasOffloadedToCPU: config.hasOffloadedToCPU,
    gpuLayers: config.gpuLayers,
    cpuLayers: config.cpuLayers,
    memoryUsage: config.memoryUsage,
  };

  let model = await prisma.model.findFirst({ where });

  if (!model) {
    model = await prisma.model.create({ data: where });
  }

  return model;
}

/**
 * Returns default (unquantized, no-offload) model config for a given name.
 */
export function defaultModelConfig(name: string): ModelConfig {
  return {
    name,
    isQuantized: false,
    quantizationType: null,
    hasOffloadedToCPU: false,
    gpuLayers: null,
    cpuLayers: null,
    memoryUsage: 0,
  };
}
