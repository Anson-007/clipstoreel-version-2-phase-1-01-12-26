import { apiFetch } from "./apiClient";

export type WatermarkReason =
  | "guest_preview"
  | "admin"
  | "clean_credits"
  | "watermarked_bucket"
  | "no_credits";

export interface WatermarkResolution {
  showWatermark: boolean;
  reason: WatermarkReason;
  planTier?: string;
  cleanCredits?: number;
  watermarkedCredits?: number;
}

/**
 * Resolves live watermark status from the user's clean_credits balance.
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
        "[watermark] Failed to fetch status from backend, defaulting to ON:",
        err,
      );
    }
    return { showWatermark: true, reason: "watermarked_bucket" };
  }
}
