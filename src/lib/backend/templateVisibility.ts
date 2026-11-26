"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "./supabaseClient";

/**
 * Fetches template IDs marked `is_active = false` in Supabase.
 * Fails open (empty set) so public listings always render immediately.
 */
export function useHiddenTemplateIds(): Set<string> {
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    supabase
      .from("template_settings")
      .select("template_id")
      .eq("is_active", false)
      .then(({ data, error }) => {
        if (!active || error || !data) return;
        setHiddenIds(new Set(data.map((row) => row.template_id as string)));
      });

    return () => {
      active = false;
    };
  }, []);

  return hiddenIds;
}
