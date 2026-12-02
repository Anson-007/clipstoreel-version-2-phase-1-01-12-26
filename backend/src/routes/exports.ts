import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";
import { requireAuth } from "../middleware/auth";

export const exportsRouter = Router();

type WatermarkMode = "default" | "on" | "off";

async function evaluateExportAccess(userId: string, templateId: string) {
  const [profileRes, templateRes, appRes] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("role, plan_tier, export_credits, watermark_free")
      .eq("id", userId)
      .single(),
    supabaseAdmin
      .from("template_settings")
      .select("is_premium, watermark_mode")
      .eq("template_id", templateId)
      .maybeSingle(),
    supabaseAdmin
      .from("app_settings")
      .select("default_watermark")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  if (profileRes.error || !profileRes.data) {
    throw new Error(profileRes.error?.message || "User profile not found.");
  }

  const profile = profileRes.data;
  const isAdmin = profile.role === "admin";
  const planTier: "basic" | "pro" =
    profile.plan_tier === "pro" ? "pro" : "basic";
  const remainingCredits = Number(profile.export_credits ?? 0);
  const isPremiumTemplate = Boolean(templateRes.data?.is_premium);

  // Resolve watermark rule: Pro / Admin / VIP are always clean
  let showWatermark = true;
  if (isAdmin || planTier === "pro" || profile.watermark_free === true) {
    showWatermark = false;
  } else {
    const mode =
      (templateRes.data?.watermark_mode as WatermarkMode) || "default";
    if (mode === "on") showWatermark = true;
    else if (mode === "off") showWatermark = false;
    else showWatermark = Boolean(appRes.data?.default_watermark ?? true);
  }

  return {
    isAdmin,
    planTier,
    remainingCredits,
    isPremiumTemplate,
    showWatermark,
  };
}

exportsRouter.post("/check", requireAuth, async (req, res) => {
  const templateId = String(req.body?.templateId || "").trim();
  if (!templateId) {
    res.status(400).json({ error: "templateId is required." });
    return;
  }

  try {
    const access = await evaluateExportAccess(req.user!.id, templateId);

    if (
      !access.isAdmin &&
      access.isPremiumTemplate &&
      access.planTier !== "pro"
    ) {
      res.status(403).json({
        allowed: false,
        code: "PRO_TEMPLATE_REQUIRED",
        error: "Upgrade to the ₹500 Pro Pack to export Pro templates.",
        planTier: access.planTier,
        remainingCredits: access.remainingCredits,
      });
      return;
    }

    if (!access.isAdmin && access.remainingCredits <= 0) {
      res.status(403).json({
        allowed: false,
        code: "NO_CREDITS",
        error:
          "You have 0 export credits left. Upgrade to the ₹500 Pro Pack for +13 watermark-free exports.",
        planTier: access.planTier,
        remainingCredits: 0,
      });
      return;
    }

    res.json({
      allowed: true,
      showWatermark: access.showWatermark,
      planTier: access.planTier,
      remainingCredits: access.remainingCredits,
      isAdmin: access.isAdmin,
    });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Failed to check export access.",
    });
  }
});

exportsRouter.post("/consume", requireAuth, async (req, res) => {
  const templateId = String(req.body?.templateId || "").trim();
  if (!templateId) {
    res.status(400).json({ error: "templateId is required." });
    return;
  }

  try {
    const access = await evaluateExportAccess(req.user!.id, templateId);

    if (
      !access.isAdmin &&
      access.isPremiumTemplate &&
      access.planTier !== "pro"
    ) {
      res.status(403).json({
        allowed: false,
        code: "PRO_TEMPLATE_REQUIRED",
        error: "Upgrade to the ₹500 Pro Pack to export Pro templates.",
        planTier: access.planTier,
        remainingCredits: access.remainingCredits,
      });
      return;
    }

    const { data, error } = await supabaseAdmin.rpc("consume_export_credit", {
      p_user_id: req.user!.id,
    });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.allowed) {
      res.status(403).json({
        allowed: false,
        code: "NO_CREDITS",
        error: "No export credits remaining.",
        planTier: row?.plan_tier || access.planTier,
        remainingCredits: Number(row?.remaining_credits ?? 0),
      });
      return;
    }

    res.json({
      allowed: true,
      remainingCredits: Number(row.remaining_credits ?? 0),
      planTier: row.plan_tier || access.planTier,
      isAdmin: access.isAdmin,
    });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Failed to consume export credit.",
    });
  }
});
