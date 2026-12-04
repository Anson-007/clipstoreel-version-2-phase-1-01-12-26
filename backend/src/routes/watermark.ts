import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";
import { optionalAuth } from "../middleware/auth";

export const watermarkRouter = Router();

watermarkRouter.get("/", optionalAuth, async (req, res) => {
  const userId = req.user?.id ?? null;

  // Guests get 2 free clean exports on signup, so preview stays clean until signed in
  if (!userId) {
    res.json({
      showWatermark: false,
      reason: "guest_preview",
      planTier: "basic",
      cleanCredits: 2,
      watermarkedCredits: 3,
    });
    return;
  }

  try {
    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("role, plan_tier, clean_credits, watermarked_credits")
      .eq("id", userId)
      .maybeSingle();

    if (error || !profile) {
      res.json({
        showWatermark: true,
        reason: "watermarked_bucket",
        planTier: "basic",
        cleanCredits: 0,
        watermarkedCredits: 0,
      });
      return;
    }

    const isAdmin = profile.role === "admin";
    const planTier = String(profile.plan_tier || "basic");
    const cleanCredits = Number(profile.clean_credits ?? 0);
    const watermarkedCredits = Number(profile.watermarked_credits ?? 0);

    if (isAdmin) {
      res.json({
        showWatermark: false,
        reason: "admin",
        planTier,
        cleanCredits,
        watermarkedCredits,
      });
      return;
    }

    if (cleanCredits > 0) {
      res.json({
        showWatermark: false,
        reason: "clean_credits",
        planTier,
        cleanCredits,
        watermarkedCredits,
      });
      return;
    }

    res.json({
      showWatermark: true,
      reason: watermarkedCredits > 0 ? "watermarked_bucket" : "no_credits",
      planTier,
      cleanCredits,
      watermarkedCredits,
    });
  } catch (err) {
    console.warn("[watermark] Error resolving status:", err);
    res.json({
      showWatermark: true,
      reason: "watermarked_bucket",
      planTier: "basic",
      cleanCredits: 0,
      watermarkedCredits: 0,
    });
  }
});
