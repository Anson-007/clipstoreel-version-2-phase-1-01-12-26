"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "./apiClient";
import type { PublicTemplateSetting } from "./types";

interface VisibilityResponse {
  hiddenIds?: string[];
  settings?: Record<string, PublicTemplateSetting>;
}

/**
 * Fetches live template settings (visibility, Pro tier, category override, display order)
 * from the separated backend API. Fails open so listings always render immediately.
 */
export function useTemplateCatalogSettings(): {
  hiddenIds: Set<string>;
  settings: Record<string, PublicTemplateSetting>;
} {
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());
  const [settings, setSettings] = useState<
    Record<string, PublicTemplateSetting>
  >(() => ({}));

  useEffect(() => {
    let active = true;

    apiFetch<VisibilityResponse>("/api/templates/visibility")
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.hiddenIds)) {
          setHiddenIds(new Set(res.hiddenIds));
        }
        if (res.settings && typeof res.settings === "object") {
          setSettings(res.settings);
        }
      })
      .catch(() => {
        // Fail open so templates still render if backend is temporarily unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  return { hiddenIds, settings };
}

export function useHiddenTemplateIds(): Set<string> {
  return useTemplateCatalogSettings().hiddenIds;
}
