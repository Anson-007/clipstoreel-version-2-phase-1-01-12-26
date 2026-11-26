import { getSupabaseClient } from "./supabaseClient";
import type { WatermarkMode } from "./types";

export type WatermarkReason =
  | "user_vip"
  | "template_on"
  | "template_off"
  | "global_default";

export interface WatermarkResolution {
  showWatermark: boolean;
  reason: WatermarkReason;
}

/**
 * Resolves whether the "clipstoreel" watermark should be burned into a template.
 * Priority: 1) User watermark_free override -> 2) Template override -> 3) Global default
 */
export async function resolveWatermarkStatus(
  templateId: string,
  userId?: string | null,
): Promise<WatermarkResolution> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { showWatermark: true, reason: "global_default" };
  }

  try {
    const [profileRes, templateRes, appRes] = await Promise.all([
      userId
        ? supabase
            .from("profiles")
            .select("watermark_free")
            .eq("id", userId)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabase
        .from("template_settings")
        .select("watermark_mode")
        .eq("template_id", templateId)
        .maybeSingle(),
      supabase
        .from("app_settings")
        .select("default_watermark")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    // Priority 1: User-level VIP / watermark-free override
    if (profileRes.data?.watermark_free === true) {
      return { showWatermark: false, reason: "user_vip" };
    }

    // Priority 2: Per-template override
    const mode =
      (templateRes.data?.watermark_mode as WatermarkMode) || "default";
    if (mode === "on") {
      return { showWatermark: true, reason: "template_on" };
    }
    if (mode === "off") {
      return { showWatermark: false, reason: "template_off" };
    }

    // Priority 3: Global master switch (defaults to true)
    const defaultEnabled = appRes.data?.default_watermark ?? true;
    return {
      showWatermark: Boolean(defaultEnabled),
      reason: "global_default",
    };
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[watermark] Failed to fetch settings, defaulting to ON:",
        err,
      );
    }
    return { showWatermark: true, reason: "global_default" };
  }
}
