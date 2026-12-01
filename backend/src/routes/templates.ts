import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";

export const templatesRouter = Router();

templatesRouter.get("/visibility", async (_req, res) => {
  const { data, error } = await supabaseAdmin
    .from("template_settings")
    .select("template_id")
    .eq("is_active", false);

  if (error) {
    res.status(500).json({ error: error.message, hiddenIds: [] });
    return;
  }

  const hiddenIds = (data || []).map((row) => row.template_id as string);
  res.json({ hiddenIds });
});
