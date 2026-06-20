import { useState, useCallback } from "react";

/**
 * Generic expand/collapse state for any ID-based list.
 *
 * Used by: AdminTable (expanded test results), TestSuiteClient (expanded prompts).
 */
export function useExpandedState<T extends string | number = number>() {
  const [expanded, setExpanded] = useState<Set<T>>(new Set());

  const toggle = useCallback((id: T) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const isExpanded = useCallback(
    (id: T) => expanded.has(id),
    [expanded]
  );

  return { toggle, isExpanded };
}
