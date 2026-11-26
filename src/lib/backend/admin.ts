import { getSupabaseClient } from "./supabaseClient";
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
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const sinceIso = getSinceIso(timeframe);

  let recentQuery = supabase
    .from("usage_events")
    .select("id, user_id, template_id, resolution, had_watermark, created_at")
    .eq("event_type", "export")
    .order("created_at", { ascending: false })
    .limit(50);

  if (sinceIso) {
    recentQuery = recentQuery.gte("created_at", sinceIso);
  }

  const [
    appRes,
    tplSettingsRes,
    profilesRes,
    tplStatsRes,
    userCountsRes,
    recentRes,
  ] = await Promise.all([
    supabase
      .from("app_settings")
      .select("default_watermark")
      .eq("id", 1)
      .maybeSingle(),
    supabase.from("template_settings").select("*"),
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.rpc("get_admin_template_stats", { p_since: sinceIso }),
    supabase.rpc("get_admin_user_export_counts", { p_since: sinceIso }),
    recentQuery,
  ]);

  if (tplStatsRes.error) throw new Error(tplStatsRes.error.message);
  if (userCountsRes.error) throw new Error(userCountsRes.error.message);
  if (profilesRes.error) throw new Error(profilesRes.error.message);

  const templateSettings: Record<string, TemplateSetting> = {};
  for (const row of (tplSettingsRes.data || []) as TemplateSetting[]) {
    templateSettings[row.template_id] = row;
  }

  const templateStats: Record<string, TemplateStatsRow> = {};
  for (const row of (tplStatsRes.data || []) as any[]) {
    templateStats[row.template_id] = {
      template_id: row.template_id,
      opens: Number(row.opens || 0),
      uploads: Number(row.uploads || 0),
      exports: Number(row.exports || 0),
      watermarked_exports: Number(row.watermarked_exports || 0),
      clean_exports: Number(row.clean_exports || 0),
    };
  }

  const userExportCounts: Record<string, UserExportCountRow> = {};
  for (const row of (userCountsRes.data || []) as any[]) {
    userExportCounts[row.user_id] = {
      user_id: row.user_id,
      exports: Number(row.exports || 0),
      last_export_at: row.last_export_at || null,
    };
  }

  return {
    defaultWatermark: appRes.data?.default_watermark ?? true,
    templateSettings,
    profiles: (profilesRes.data || []) as UserProfile[],
    templateStats,
    userExportCounts,
    recentExports: (recentRes.data || []) as RecentExportRow[],
  };
}

export async function updateGlobalWatermark(
  defaultWatermark: boolean,
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase.from("app_settings").upsert(
    {
      id: 1,
      default_watermark: defaultWatermark,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (error) throw new Error(error.message);
}

export async function upsertTemplateSetting(params: {
  templateId: string;
  watermarkMode: WatermarkMode;
  isActive: boolean;
}): Promise<TemplateSetting> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const payload = {
    template_id: params.templateId,
    watermark_mode: params.watermarkMode,
    is_active: params.isActive,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("template_settings")
    .upsert(payload, { onConflict: "template_id" })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as TemplateSetting;
}

export async function updateUserWatermarkFree(
  userId: string,
  watermarkFree: boolean,
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase
    .from("profiles")
    .update({ watermark_free: watermarkFree })
    .eq("id", userId);

  if (error) throw new Error(error.message);
}
