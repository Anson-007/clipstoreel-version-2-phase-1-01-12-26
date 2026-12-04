import { Router } from "express";
import { supabaseAdmin, createUserSupabaseClient } from "../config/supabase";
import { requireAuth, requireAdmin } from "../middleware/auth";

export const adminRouter = Router();

type AdminTimeframe = "today" | "7d" | "30d" | "all";
const ALLOWED_MODES = new Set(["default", "on", "off"]);

function getSinceIso(timeframe: AdminTimeframe): string | null {
  const now = new Date();
  if (timeframe === "today") {
    return new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).toISOString();
  }
  if (timeframe === "7d") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  }
  if (timeframe === "30d") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  }
  return null;
}

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get("/dashboard", async (req, res) => {
  const rawTf = String(req.query.timeframe || "all") as AdminTimeframe;
  const timeframe: AdminTimeframe = ["today", "7d", "30d", "all"].includes(
    rawTf,
  )
    ? rawTf
    : "all";

  const sinceIso = getSinceIso(timeframe);
  const userClient = createUserSupabaseClient(req.accessToken!);

  let recentQuery = supabaseAdmin
    .from("usage_events")
    .select("id, user_id, template_id, resolution, had_watermark, created_at")
    .eq("event_type", "export")
    .order("created_at", { ascending: false })
    .limit(50);

  let paymentsQuery = supabaseAdmin
    .from("payments")
    .select(
      "id, user_id, plan_id, razorpay_order_id, razorpay_payment_id, amount_paise, currency, credits_added, clean_credits_added, watermarked_credits_reset, status, created_at, paid_at",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (sinceIso) {
    recentQuery = recentQuery.gte("created_at", sinceIso);
    paymentsQuery = paymentsQuery.gte("created_at", sinceIso);
  }

  const [
    tplSettingsRes,
    profilesRes,
    tplStatsRes,
    userCountsRes,
    recentRes,
    paymentsRes,
  ] = await Promise.all([
    supabaseAdmin.from("template_settings").select("*"),
    supabaseAdmin
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    userClient.rpc("get_admin_template_stats", { p_since: sinceIso }),
    userClient.rpc("get_admin_user_export_counts", { p_since: sinceIso }),
    recentQuery,
    paymentsQuery,
  ]);

  if (tplStatsRes.error) {
    res.status(500).json({ error: tplStatsRes.error.message });
    return;
  }
  if (userCountsRes.error) {
    res.status(500).json({ error: userCountsRes.error.message });
    return;
  }
  if (profilesRes.error) {
    res.status(500).json({ error: profilesRes.error.message });
    return;
  }

  const templateSettings: Record<string, unknown> = {};
  for (const row of tplSettingsRes.data || []) {
    templateSettings[row.template_id] = row;
  }

  const templateStats: Record<string, unknown> = {};
  for (const row of (tplStatsRes.data || []) as Record<string, unknown>[]) {
    const id = String(row.template_id);
    templateStats[id] = {
      template_id: id,
      opens: Number(row.opens || 0),
      uploads: Number(row.uploads || 0),
      exports: Number(row.exports || 0),
      watermarked_exports: Number(row.watermarked_exports || 0),
      clean_exports: Number(row.clean_exports || 0),
    };
  }

  const userExportCounts: Record<string, unknown> = {};
  for (const row of (userCountsRes.data || []) as Record<string, unknown>[]) {
    const uid = String(row.user_id);
    userExportCounts[uid] = {
      user_id: uid,
      exports: Number(row.exports || 0),
      last_export_at: row.last_export_at || null,
    };
  }

  res.json({
    templateSettings,
    profiles: profilesRes.data || [],
    templateStats,
    userExportCounts,
    recentExports: recentRes.data || [],
    recentPayments: paymentsRes.data || [],
  });
});

adminRouter.put("/templates/:templateId", async (req, res) => {
  const templateId = req.params.templateId;
  const { watermarkMode, isActive, isPremium, category, displayOrder } =
    req.body || {};

  if (typeof isActive !== "boolean") {
    res.status(400).json({ error: "isActive boolean is required." });
    return;
  }

  const resolvedWatermarkMode =
    typeof watermarkMode === "string" && ALLOWED_MODES.has(watermarkMode)
      ? watermarkMode
      : "default";

  const payload: Record<string, unknown> = {
    template_id: templateId,
    watermark_mode: resolvedWatermarkMode,
    is_active: isActive,
    updated_at: new Date().toISOString(),
  };

  if (typeof isPremium === "boolean") {
    payload.is_premium = isPremium;
  }
  if (category === null || typeof category === "string") {
    payload.category =
      typeof category === "string" && category.trim() ? category.trim() : null;
  }
  if (displayOrder === null || typeof displayOrder === "number") {
    payload.display_order = displayOrder;
  }

  const { data, error } = await supabaseAdmin
    .from("template_settings")
    .upsert(payload, { onConflict: "template_id" })
    .select("*")
    .single();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json({ setting: data });
});

adminRouter.patch("/users/:userId/plan", async (req, res) => {
  const userId = req.params.userId;
  const { planTier, cleanCredits, watermarkedCredits, draftSlots } =
    req.body || {};

  const { data: current, error: currentErr } = await supabaseAdmin
    .from("profiles")
    .select("clean_credits, watermarked_credits")
    .eq("id", userId)
    .single();

  if (currentErr || !current) {
    res.status(404).json({ error: "User profile not found." });
    return;
  }

  const updates: Record<string, unknown> = {};

  if (planTier !== undefined) {
    const trimmed = String(planTier).trim().toLowerCase();
    if (!trimmed) {
      res.status(400).json({ error: "planTier must be a non-empty string." });
      return;
    }
    updates.plan_tier = trimmed;
  }

  let nextClean = Number(current.clean_credits ?? 0);
  let nextWm = Number(current.watermarked_credits ?? 0);
  let creditsTouched = false;

  if (cleanCredits !== undefined) {
    const parsed = Number(cleanCredits);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 10000) {
      res.status(400).json({
        error: "cleanCredits must be an integer between 0 and 10000.",
      });
      return;
    }
    nextClean = parsed;
    updates.clean_credits = parsed;
    creditsTouched = true;
  }

  if (watermarkedCredits !== undefined) {
    const parsed = Number(watermarkedCredits);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 10000) {
      res.status(400).json({
        error: "watermarkedCredits must be an integer between 0 and 10000.",
      });
      return;
    }
    nextWm = parsed;
    updates.watermarked_credits = parsed;
    creditsTouched = true;
  }

  if (creditsTouched) {
    updates.export_credits = nextClean + nextWm;
  }

  if (draftSlots !== undefined) {
    const parsed = Number(draftSlots);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 100) {
      res
        .status(400)
        .json({ error: "draftSlots must be an integer between 0 and 100." });
      return;
    }
    updates.draft_slots = parsed;
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({
      error:
        "Provide planTier, cleanCredits, watermarkedCredits, or draftSlots.",
    });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select("*")
    .single();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json({ profile: data });
});
