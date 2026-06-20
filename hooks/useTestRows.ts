import { useState, useRef, useCallback } from "react";
import type { TestRow } from "@/lib/types";

/**
 * Manages an array of TestRow items with add/remove/update/reset operations.
 * Replaces module-level _tmpId counters with a stable useRef.
 *
 * Used by: AdminTable (edit mode), AddRunForm (new run tests).
 */
export function useTestRows(initial: TestRow[] = []) {
  const [rows, setRows] = useState<TestRow[]>(initial);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const nextId = useRef(0);

  const addRow = useCallback(() => {
    setRows((prev) => [
      ...prev,
      {
        id: `new-${++nextId.current}`,
        testName: "",
        category: "reasoning",
        passed: false,
        score: "",
        isNew: true,
      },
    ]);
  }, []);

  const removeRow = useCallback((id: number | string) => {
    if (typeof id === "number") {
      setDeletedIds((prev) => [...prev, id]);
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const updateRow = useCallback((id: number | string, patch: Partial<TestRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const reset = useCallback((newRows: TestRow[] = []) => {
    setRows(newRows);
    setDeletedIds([]);
  }, []);

  return { rows, deletedIds, addRow, removeRow, updateRow, reset };
}
