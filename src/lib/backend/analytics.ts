import { getSupabaseClient } from "./supabaseClient";
import { UsageEventType } from "./types";

interface TrackUsageEventParams {
  templateId: string;
  eventType: UsageEventType;
  userId?: string | null;
  resolution?: string;
  hadWatermark?: boolean;
}

const OPEN_DEDUPE_MS = 5000;
const recentOpenTimestamps = new Map<string, number>();

export async function trackUsageEvent({
  templateId,
  eventType,
  userId = null,
  resolution,
  hadWatermark,
}: TrackUsageEventParams): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  if (eventType === "open") {
    const now = Date.now();
    const lastLogged = recentOpenTimestamps.get(templateId) ?? 0;
    if (now - lastLogged < OPEN_DEDUPE_MS) {
      return;
    }
    recentOpenTimestamps.set(templateId, now);
  }

  try {
    await supabase.from("usage_events").insert({
      template_id: templateId,
      event_type: eventType,
      user_id: userId,
      resolution: resolution ?? null,
      had_watermark: typeof hadWatermark === "boolean" ? hadWatermark : null,
    });
  } catch (err) {
    // Analytics must never block or break editing/exporting
    if (process.env.NODE_ENV === "development") {
      console.warn("[analytics] Failed to log event:", err);
    }
  }
}
