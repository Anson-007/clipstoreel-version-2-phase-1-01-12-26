import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";
import { requireAuth } from "../middleware/auth";

export const exportsRouter = Router();

async function evaluateExportAccess(userId: string, templateId: string) {
  const [profileRes, templateRes] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("role, plan_tier, clean_credits, watermarked_credits")
      .eq("id", userId)
      .single(),
    supabaseAdmin
      .from("template_settings")
      .select("is_premium")
      .eq("template_id", templateId)
      .maybeSingle(),
  ]);

  if (profileRes.error || !profileRes.data) {
    throw new Error(profileRes.error?.message || "User profile not found.");
  }

  const profile = profileRes.data;
  const isAdmin = profile.role === "admin";
  const planTier = String(profile.plan_tier || "basic");
  const hasPaidAccess = isAdmin || planTier !== "basic";
  const cleanCredits = Math.max(0, Number(profile.clean_credits ?? 0));
  const watermarkedCredits = Math.max(
    0,
    Number(profile.watermarked_credits ?? 0),
  );
  const totalCredits = cleanCredits + watermarkedCredits;
  const isPremiumTemplate = Boolean(templateRes.data?.is_premium);
  const showWatermark = !(isAdmin || cleanCredits > 0);

  return {
    isAdmin,
    planTier,
    hasPaidAccess,
    cleanCredits,
    watermarkedCredits,
    totalCredits,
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

    if (!access.hasPaidAccess && access.isPremiumTemplate) {
      res.status(403).json({
        allowed: false,
        code: "PRO_TEMPLATE_REQUIRED",
        error: "Upgrade to the ₹500 Pro Pack to export Pro templates.",
        planTier: access.planTier,
        cleanCredits: access.cleanCredits,
        watermarkedCredits: access.watermarkedCredits,
        remainingCredits: access.totalCredits,
      });
      return;
    }

    if (!access.isAdmin && access.totalCredits <= 0) {
      res.status(403).json({
        allowed: false,
        code: "NO_CREDITS",
        error:
          "You have 0 export credits left. Upgrade to the ₹500 Pro Pack for 10 watermark-free exports + 3 bonus watermarked exports.",
        planTier: access.planTier,
        cleanCredits: 0,
        watermarkedCredits: 0,
        remainingCredits: 0,
      });
      return;
    }

    res.json({
      allowed: true,
      showWatermark: access.showWatermark,
      planTier: access.planTier,
      cleanCredits: access.cleanCredits,
      watermarkedCredits: access.watermarkedCredits,
      remainingCredits: access.totalCredits,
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

    if (!access.hasPaidAccess && access.isPremiumTemplate) {
      res.status(403).json({
        allowed: false,
        code: "PRO_TEMPLATE_REQUIRED",
        error: "Upgrade to the ₹500 Pro Pack to export Pro templates.",
        planTier: access.planTier,
        cleanCredits: access.cleanCredits,
        watermarkedCredits: access.watermarkedCredits,
        remainingCredits: access.totalCredits,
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
        cleanCredits: Number(row?.remaining_clean ?? 0),
        watermarkedCredits: Number(row?.remaining_watermarked ?? 0),
        remainingCredits: Number(row?.remaining_total ?? 0),
      });
      return;
    }

    res.json({
      allowed: true,
      hadWatermark: Boolean(row.had_watermark),
      cleanCredits: Number(row.remaining_clean ?? 0),
      watermarkedCredits: Number(row.remaining_watermarked ?? 0),
      remainingCredits: Number(row.remaining_total ?? 0),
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
