import { apiFetch } from "./apiClient";
import type {
  PaymentRecord,
  PlanTier,
  TemplateSetting,
  UserProfile,
} from "./types";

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
  templateSettings: Record<string, TemplateSetting>;
  profiles: UserProfile[];
  templateStats: Record<string, TemplateStatsRow>;
  userExportCounts: Record<string, UserExportCountRow>;
  recentExports: RecentExportRow[];
  recentPayments?: PaymentRecord[];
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

export async function upsertTemplateSetting(params: {
  templateId: string;
  isActive: boolean;
  isPremium?: boolean;
  category?: string | null;
  displayOrder?: number | null;
}): Promise<TemplateSetting> {
  const res = await apiFetch<{ setting: TemplateSetting }>(
    `/api/admin/templates/${encodeURIComponent(params.templateId)}`,
    {
      method: "PUT",
      requireAuth: true,
      body: {
        isActive: params.isActive,
        ...(typeof params.isPremium === "boolean"
          ? { isPremium: params.isPremium }
          : {}),
        ...(params.category !== undefined ? { category: params.category } : {}),
        ...(params.displayOrder !== undefined
          ? { displayOrder: params.displayOrder }
          : {}),
      },
    },
  );
  return res.setting;
}

export async function updateUserPlan(
  userId: string,
  params: {
    planTier?: PlanTier;
    cleanCredits?: number;
    watermarkedCredits?: number;
    draftSlots?: number;
  },
): Promise<UserProfile> {
  const res = await apiFetch<{ profile: UserProfile }>(
    `/api/admin/users/${encodeURIComponent(userId)}/plan`,
    {
      method: "PATCH",
      requireAuth: true,
      body: params,
    },
  );
  return res.profile;
}
