"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "./apiClient";

/**
 * Fetches template IDs marked `is_active = false` from the backend API.
 * Fails open (empty set) so public listings always render immediately.
 */
export function useHiddenTemplateIds(): Set<string> {
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;

    apiFetch<{ hiddenIds: string[] }>("/api/templates/visibility")
      .then((res) => {
        if (!active || !Array.isArray(res.hiddenIds)) return;
        setHiddenIds(new Set(res.hiddenIds));
      })
      .catch(() => {
        // Fail open so templates still render if backend is unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  return hiddenIds;
}
