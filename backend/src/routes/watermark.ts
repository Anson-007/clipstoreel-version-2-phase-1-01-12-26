import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";
import { optionalAuth } from "../middleware/auth";

export const watermarkRouter = Router();

type WatermarkMode = "default" | "on" | "off";

watermarkRouter.get("/", optionalAuth, async (req, res) => {
  const templateId = String(req.query.templateId || "").trim();
  if (!templateId) {
    res.status(400).json({ error: "templateId query parameter is required." });
    return;
  }

  const userId = req.user?.id ?? null;

  try {
    const [profileRes, templateRes, appRes] = await Promise.all([
      userId
        ? supabaseAdmin
            .from("profiles")
            .select("watermark_free, plan_tier, role")
            .eq("id", userId)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabaseAdmin
        .from("template_settings")
        .select("watermark_mode")
        .eq("template_id", templateId)
        .maybeSingle(),
      supabaseAdmin
        .from("app_settings")
        .select("default_watermark")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    if (
      profileRes.data?.plan_tier === "pro" ||
      profileRes.data?.role === "admin"
    ) {
      res.json({ showWatermark: false, reason: "user_pro" });
      return;
    }

    if (profileRes.data?.watermark_free === true) {
      res.json({ showWatermark: false, reason: "user_vip" });
      return;
    }

    const mode =
      (templateRes.data?.watermark_mode as WatermarkMode) || "default";
    if (mode === "on") {
      res.json({ showWatermark: true, reason: "template_on" });
      return;
    }
    if (mode === "off") {
      res.json({ showWatermark: false, reason: "template_off" });
      return;
    }

    const defaultEnabled = appRes.data?.default_watermark ?? true;
    res.json({
      showWatermark: Boolean(defaultEnabled),
      reason: "global_default",
    });
  } catch (err) {
    console.warn("[watermark] Error resolving status:", err);
    res.json({ showWatermark: true, reason: "global_default" });
  }
});
