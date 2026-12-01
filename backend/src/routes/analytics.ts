import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";
import { optionalAuth } from "../middleware/auth";

export const analyticsRouter = Router();

const ALLOWED_EVENTS = new Set(["open", "upload", "export"]);

analyticsRouter.post("/event", optionalAuth, async (req, res) => {
  const { templateId, eventType, resolution, hadWatermark } = req.body || {};

  if (!templateId || typeof templateId !== "string") {
    res.status(400).json({ error: "Valid templateId is required." });
    return;
  }
  if (!eventType || !ALLOWED_EVENTS.has(eventType)) {
    res.status(400).json({ error: "Valid eventType is required." });
    return;
  }

  const { error } = await supabaseAdmin.from("usage_events").insert({
    template_id: templateId,
    event_type: eventType,
    user_id: req.user?.id ?? null,
    resolution: typeof resolution === "string" ? resolution : null,
    had_watermark: typeof hadWatermark === "boolean" ? hadWatermark : null,
  });

  if (error) {
    console.warn("[analytics] Insert failed:", error.message);
    res.status(500).json({ ok: false });
    return;
  }

  res.status(201).json({ ok: true });
});
