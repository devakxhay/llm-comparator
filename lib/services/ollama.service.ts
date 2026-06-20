import { OLLAMA_API_URL } from "@/lib/constants";
import type { LlmModel } from "@/lib/types";

// ── Types ────────────────────────────────────────────────────────────────────

export interface OllamaGenerateOptions {
  stream?: boolean;
  keepAlive?: number;
}

export interface OllamaGenerateResult {
  response: string;
  eval_count: number;
  eval_duration: number;
  load_duration: number;
  prompt_eval_duration: number;
  prompt_eval_count: number;
}

export interface ExtractedMetrics {
  tokensPerSec: number;
  ttft: number;
  promptTokens: number;
  outputTokens: number;
}

// ── API Functions ────────────────────────────────────────────────────────────

/**
 * List all locally available models from Ollama.
 */
export async function listModels(): Promise<LlmModel[]> {
  try {
    const response = await fetch(`${OLLAMA_API_URL}/tags`);
    const data = await response.json();
    if (data.models) {
      return data.models.map((model: any) => ({ name: model.name }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching models:", error);
    return [];
  }
}

/**
 * Send a prompt to Ollama and return the raw response.
 */
export async function generateCompletion(
  model: string,
  prompt: string,
  options: OllamaGenerateOptions = {}
): Promise<OllamaGenerateResult> {
  const response = await fetch(`${OLLAMA_API_URL}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      prompt,
      stream: options.stream ?? false,
      ...(options.keepAlive !== undefined && { keep_alive: options.keepAlive }),
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Extract performance metrics from a raw Ollama response.
 * Formula: tokens/sec = (eval_count / eval_duration_ns) * 1e9
 * TTFT = (load_duration + prompt_eval_duration) / 1e9  (in seconds)
 */
export function extractMetrics(data: OllamaGenerateResult): ExtractedMetrics {
  const tokensPerSec =
    data.eval_count && data.eval_duration
      ? (data.eval_count / data.eval_duration) * 1e9
      : 0;

  const ttft =
    data.load_duration && data.prompt_eval_duration
      ? (data.load_duration + data.prompt_eval_duration) / 1e9
      : 0;

  return {
    tokensPerSec: parseFloat(tokensPerSec.toFixed(2)),
    ttft: parseFloat(ttft.toFixed(2)),
    promptTokens: data.prompt_eval_count || 0,
    outputTokens: data.eval_count || 0,
  };
}
