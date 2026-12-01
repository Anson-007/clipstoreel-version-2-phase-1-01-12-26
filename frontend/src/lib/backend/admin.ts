import { apiFetch } from "./apiClient";
import type { TemplateSetting, UserProfile, WatermarkMode } from "./types";

export type AdminTimeframe = "today" | "7d" | "30d" | "all";

export interface TemplateStatsRow {
  template_id: string;
  opens: number;
  uploads: number;
  exports: number;
  watermarked_exports: number;
  clean_exports: number;
}

export interface UserExportCountRow {
  user_id: string;
  exports: number;
  last_export_at: string | null;
}

export interface RecentExportRow {
  id: number;
  user_id: string | null;
  template_id: string;
  resolution: string | null;
  had_watermark: boolean | null;
  created_at: string;
}

export interface AdminDashboardData {
  defaultWatermark: boolean;
  templateSettings: Record<string, TemplateSetting>;
  profiles: UserProfile[];
  templateStats: Record<string, TemplateStatsRow>;
  userExportCounts: Record<string, UserExportCountRow>;
  recentExports: RecentExportRow[];
}

export function getSinceIso(timeframe: AdminTimeframe): string | null {
  const now = new Date();
  if (timeframe === "today") {
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    return startOfDay.toISOString();
  }
  if (timeframe === "7d") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  }
  if (timeframe === "30d") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  }
  return null;
}

export async function fetchAdminDashboardData(
  timeframe: AdminTimeframe,
): Promise<AdminDashboardData> {
  return apiFetch<AdminDashboardData>(
    `/api/admin/dashboard?timeframe=${encodeURIComponent(timeframe)}`,
    { requireAuth: true },
  );
}

export async function updateGlobalWatermark(
  defaultWatermark: boolean,
): Promise<void> {
  await apiFetch<{ ok: boolean }>("/api/admin/settings/watermark", {
    method: "PATCH",
    requireAuth: true,
    body: { defaultWatermark },
  });
}

export async function upsertTemplateSetting(params: {
  templateId: string;
  watermarkMode: WatermarkMode;
  isActive: boolean;
}): Promise<TemplateSetting> {
  const res = await apiFetch<{ setting: TemplateSetting }>(
    `/api/admin/templates/${encodeURIComponent(params.templateId)}`,
    {
      method: "PUT",
      requireAuth: true,
      body: {
        watermarkMode: params.watermarkMode,
        isActive: params.isActive,
      },
    },
  );
  return res.setting;
}

export async function updateUserWatermarkFree(
  userId: string,
  watermarkFree: boolean,
): Promise<void> {
  await apiFetch<{ ok: boolean }>(
    `/api/admin/users/${encodeURIComponent(userId)}/watermark-free`,
    {
      method: "PATCH",
      requireAuth: true,
      body: { watermarkFree },
    },
  );
}
