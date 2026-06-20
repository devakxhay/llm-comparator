// ── Test categories (used across admin, forms, test suite) ───────────────────
export const TEST_CATEGORIES = [
  "reasoning",
  "knowledge",
  "coding",
  "math",
  "language",
  "other",
] as const;

// ── Ollama API ───────────────────────────────────────────────────────────────
export const OLLAMA_API_URL =
  process.env.OLLAMA_API_URL || "http://localhost:11434/api";

// ── Shared input class (used by admin table, forms) ──────────────────────────
export const INPUT_CLS =
  "w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-100 placeholder:text-zinc-600";
