import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";

export const templatesRouter = Router();

templatesRouter.get("/visibility", async (_req, res) => {
  const { data, error } = await supabaseAdmin
    .from("template_settings")
    .select("template_id, is_active, is_premium, category, display_order");

  if (error) {
    res.status(500).json({ error: error.message, hiddenIds: [], settings: {} });
    return;
  }

  const hiddenIds: string[] = [];
  const settings: Record<
    string,
    {
      is_active: boolean;
      is_premium: boolean;
      category: string | null;
      display_order: number | null;
    }
  > = {};

  for (const row of data || []) {
    const id = String(row.template_id);
    const isActive = row.is_active !== false;
    if (!isActive) hiddenIds.push(id);

    settings[id] = {
      is_active: isActive,
      is_premium: Boolean(row.is_premium),
      category: typeof row.category === "string" ? row.category : null,
      display_order:
        typeof row.display_order === "number" ? row.display_order : null,
    };
  }

  res.json({ hiddenIds, settings });
});
