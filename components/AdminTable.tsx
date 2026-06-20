"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { updateBenchmarkRun, deleteBenchmarkRun } from "@/app/actions/benchmark.actions";
import { useExpandedState } from "@/hooks/useExpandedState";
import RunViewRow from "@/components/admin/RunViewRow";
import RunEditRow from "@/components/admin/RunEditRow";
import type { RunWithTests, TestRow } from "@/lib/types";

interface AdminTableProps {
  runs: RunWithTests[];
  models: { name: string }[];
}

export default function AdminTable({ runs, models }: AdminTableProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const { toggle, isExpanded } = useExpandedState();

  const handleDelete = useCallback(
    async (id: number) => {
      if (!confirm("Delete this benchmark run?")) return;
      await deleteBenchmarkRun(id);
      router.refresh();
    },
    [router]
  );

  const handleSave = useCallback(
    async (
      e: React.FormEvent<HTMLFormElement>,
      runId: number,
      testRows: TestRow[],
      deletedTestIds: number[]
    ) => {
      const form = e.currentTarget;
      const formData = new FormData(form);
      formData.set("testRows", JSON.stringify(testRows));
      formData.set("deletedTestIds", JSON.stringify(deletedTestIds));

      // hidden fields not in form
      if (!formData.has("promptTokens"))
        formData.set("promptTokens", "0");
      if (!formData.has("outputTokens"))
        formData.set("outputTokens", "0");

      await updateBenchmarkRun(runId, formData);
      setEditingId(null);
      router.refresh();
    },
    [router]
  );

  const COLUMNS = [
    "",
    "Session",
    "Model",
    "Memory",
    "Tok/s",
    "TTFT",
    "CPU",
    "Quant",
    "Tests",
    "",
  ] as const;

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl overflow-hidden shadow-2xl">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              {COLUMNS.map((col, i) => (
                <th
                  key={i}
                  className="px-4 py-3 text-left text-zinc-500 font-medium text-xs uppercase tracking-wider"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {runs.map((run) =>
              editingId === run.id ? (
                <RunEditRow
                  key={run.id}
                  run={run}
                  models={models}
                  onSave={handleSave}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <RunViewRow
                  key={run.id}
                  run={run}
                  isExpanded={isExpanded(run.id)}
                  onToggleExpand={() => toggle(run.id)}
                  onStartEdit={() => setEditingId(run.id)}
                  onDelete={() => handleDelete(run.id)}
                />
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}