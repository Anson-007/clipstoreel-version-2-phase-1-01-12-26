import { apiFetch } from "./apiClient";

export type WatermarkReason =
  | "user_pro"
  | "user_vip"
  | "template_on"
  | "template_off"
  | "global_default";

export interface WatermarkResolution {
  showWatermark: boolean;
  reason: WatermarkReason;
}

/**
 * Resolves watermark status via the separated backend API.
 * User identity is verified server-side from the Supabase Bearer JWT.
 */
export async function resolveWatermarkStatus(
  templateId: string,
  _userId?: string | null,
): Promise<WatermarkResolution> {
  try {
    return await apiFetch<WatermarkResolution>(
      `/api/watermark?templateId=${encodeURIComponent(templateId)}`,
    );
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[watermark] Failed to fetch settings from backend, defaulting to ON:",
        err,
      );
    }
    return { showWatermark: true, reason: "global_default" };
  }
}
