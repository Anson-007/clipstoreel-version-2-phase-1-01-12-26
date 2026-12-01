import { apiFetch } from "./apiClient";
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
  resolution,
  hadWatermark,
}: TrackUsageEventParams): Promise<void> {
  if (eventType === "open") {
    const now = Date.now();
    const lastLogged = recentOpenTimestamps.get(templateId) ?? 0;
    if (now - lastLogged < OPEN_DEDUPE_MS) {
      return;
    }
    recentOpenTimestamps.set(templateId, now);
  }

  try {
    await apiFetch<{ ok: boolean }>("/api/analytics/event", {
      method: "POST",
      body: {
        templateId,
        eventType,
        resolution: resolution ?? null,
        hadWatermark: typeof hadWatermark === "boolean" ? hadWatermark : null,
      },
    });
  } catch (err) {
    // Analytics must never block or break editing/exporting
    if (process.env.NODE_ENV === "development") {
      console.warn("[analytics] Failed to log event:", err);
    }
  }
}
