import crypto from "crypto";
import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";
import { requireAuth, requireAdmin } from "../middleware/auth";

const ASSETS_BUCKET = "template-assets";
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_AMBIENT = new Set(["subtle", "medium", "vivid"]);
const ALLOWED_REDIRECT_MODES = new Set(["theme", "category"]);
const ALLOWED_IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif"]);

const DEFAULT_SPOTLIGHT = {
  id: 1,
  enabled: true,
  slug: "avengers-doomsday",
  badge_text: "DOOMSDAY DROP",
  title: "Avengers: Doomsday",
  subtitle: "Beat-synced green-aura edits & viral cuts ready in seconds.",
  primary_color: "#10b981",
  secondary_color: "#059669",
  ambient_intensity: "medium" as const,
  template_ids: [] as string[],
  cycle_seconds: 3.5,
  redirect_mode: "theme" as const,
  redirect_category: null as string | null,
  updated_at: new Date().toISOString(),
};

function sanitizeHex(val: unknown, fallback: string): string {
  const s = String(val || "").trim();
  return HEX_COLOR_REGEX.test(s) ? s.toLowerCase() : fallback;
}

function sanitizeSlug(val: unknown, fallback: string): string {
  const cleaned = String(val || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || fallback;
}

function sanitizeImageExt(val: unknown): string {
  const cleaned = String(val || "jpg")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return ALLOWED_IMAGE_EXTS.has(cleaned) ? cleaned : "jpg";
}

async function fetchHomeConfig(includeInactive: boolean) {
  let catQuery = supabaseAdmin
    .from("home_categories")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (!includeInactive) {
    catQuery = catQuery.eq("is_active", true);
  }

  const [spotRes, catRes] = await Promise.all([
    supabaseAdmin.from("hero_spotlight").select("*").eq("id", 1).maybeSingle(),
    catQuery,
  ]);

  if (spotRes.error) throw new Error(spotRes.error.message);
  if (catRes.error) throw new Error(catRes.error.message);

  return {
    spotlight: spotRes.data || DEFAULT_SPOTLIGHT,
    categories: catRes.data || [],
  };
}

// ==========================================
// PUBLIC ROUTER: /api/home-config
// ==========================================
export const homeConfigPublicRouter = Router();

homeConfigPublicRouter.get("/", async (_req, res) => {
  try {
    const config = await fetchHomeConfig(false);
    res.json(config);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to load home config.",
    });
  }
});

// ==========================================
// ADMIN ROUTER: /api/admin/home-config
// ==========================================
export const homeConfigAdminRouter = Router();
homeConfigAdminRouter.use(requireAuth, requireAdmin);

homeConfigAdminRouter.get("/", async (_req, res) => {
  try {
    const config = await fetchHomeConfig(true);
    res.json(config);
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error
          ? err.message
          : "Failed to load admin home config.",
    });
  }
});

homeConfigAdminRouter.put("/spotlight", async (req, res) => {
  const body = req.body || {};

  const enabled = Boolean(body.enabled);
  const title = String(body.title || "Featured Theme")
    .trim()
    .slice(0, 80);
  const slug = sanitizeSlug(body.slug || title, "featured-theme");
  const badgeText = String(body.badgeText || "FEATURED DROP")
    .trim()
    .slice(0, 40);
  const subtitle = String(body.subtitle || "")
    .trim()
    .slice(0, 180);
  const primaryColor = sanitizeHex(body.primaryColor, "#10b981");
  const secondaryColor = sanitizeHex(body.secondaryColor, "#059669");

  const rawAmbient = String(body.ambientIntensity || "medium").toLowerCase();
  const ambientIntensity = ALLOWED_AMBIENT.has(rawAmbient)
    ? rawAmbient
    : "medium";

  const rawRedirect = String(body.redirectMode || "theme").toLowerCase();
  const redirectMode = ALLOWED_REDIRECT_MODES.has(rawRedirect)
    ? rawRedirect
    : "theme";

  const redirectCategory =
    typeof body.redirectCategory === "string" && body.redirectCategory.trim()
      ? body.redirectCategory.trim().slice(0, 60)
      : null;

  const rawCycle = Number(body.cycleSeconds ?? 3.5);
  const cycleSeconds = Number.isFinite(rawCycle)
    ? Math.min(10, Math.max(2, Math.round(rawCycle * 10) / 10))
    : 3.5;

  const rawIds: unknown[] = Array.isArray(body.templateIds)
    ? body.templateIds
    : [];
  const templateIds = Array.from(
    new Set(
      rawIds.map((id) => String(id || "").trim()).filter((id) => id.length > 0),
    ),
  ).slice(0, 5);

  try {
    const { data, error } = await supabaseAdmin
      .from("hero_spotlight")
      .upsert(
        {
          id: 1,
          enabled,
          slug,
          badge_text: badgeText,
          title,
          subtitle,
          primary_color: primaryColor,
          secondary_color: secondaryColor,
          ambient_intensity: ambientIntensity,
          template_ids: templateIds,
          cycle_seconds: cycleSeconds,
          redirect_mode: redirectMode,
          redirect_category: redirectCategory,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      )
      .select("*")
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ spotlight: data });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Failed to save hero spotlight.",
    });
  }
});

// Direct-to-Storage 16:9 category cover upload URL (public template-assets bucket)
homeConfigAdminRouter.post("/upload-url", async (req, res) => {
  const ext = sanitizeImageExt(req.body?.extension);
  const uniqueName = `cat_${Date.now()}_${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const path = `categories/${uniqueName}`;

  try {
    const { data, error } = await supabaseAdmin.storage
      .from(ASSETS_BUCKET)
      .createSignedUploadUrl(path);

    if (error || !data?.signedUrl) {
      res.status(500).json({
        error: error?.message || "Failed to generate upload URL.",
      });
      return;
    }

    const { data: pub } = supabaseAdmin.storage
      .from(ASSETS_BUCKET)
      .getPublicUrl(path);

    res.json({
      path,
      signedUrl: data.signedUrl,
      token: data.token,
      publicUrl: pub.publicUrl,
    });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Failed to prepare image upload.",
    });
  }
});

// Create a new Home Category card
homeConfigAdminRouter.post("/categories", async (req, res) => {
  const body = req.body || {};
  const label = String(body.label || "")
    .trim()
    .slice(0, 60);
  const targetCategory = String(body.targetCategory || "")
    .trim()
    .slice(0, 60);
  const thumbnailUrl = String(body.thumbnailUrl || "")
    .trim()
    .slice(0, 1000);
  const accentColor = sanitizeHex(body.accentColor, "#7c3aed");
  const displayOrder = Number.isInteger(Number(body.displayOrder))
    ? Number(body.displayOrder)
    : 100;
  const isActive = body.isActive !== false;

  if (!label || !targetCategory) {
    res.status(400).json({ error: "label and targetCategory are required." });
    return;
  }

  try {
    const { data, error } = await supabaseAdmin
      .from("home_categories")
      .insert({
        label,
        target_category: targetCategory,
        thumbnail_url: thumbnailUrl,
        accent_color: accentColor,
        display_order: displayOrder,
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.status(201).json({ category: data });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Failed to create category card.",
    });
  }
});

// Update an existing Home Category card
homeConfigAdminRouter.put("/categories/:id", async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: "Invalid category ID." });
    return;
  }

  const body = req.body || {};
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (typeof body.label === "string" && body.label.trim()) {
    updates.label = body.label.trim().slice(0, 60);
  }
  if (typeof body.targetCategory === "string" && body.targetCategory.trim()) {
    updates.target_category = body.targetCategory.trim().slice(0, 60);
  }
  if (typeof body.thumbnailUrl === "string") {
    updates.thumbnail_url = body.thumbnailUrl.trim().slice(0, 1000);
  }
  if (typeof body.accentColor === "string") {
    updates.accent_color = sanitizeHex(body.accentColor, "#7c3aed");
  }
  if (
    body.displayOrder !== undefined &&
    Number.isInteger(Number(body.displayOrder))
  ) {
    updates.display_order = Number(body.displayOrder);
  }
  if (typeof body.isActive === "boolean") {
    updates.is_active = body.isActive;
  }

  try {
    const { data, error } = await supabaseAdmin
      .from("home_categories")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ category: data });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Failed to update category card.",
    });
  }
});

// Delete a Home Category card
homeConfigAdminRouter.delete("/categories/:id", async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: "Invalid category ID." });
    return;
  }

  try {
    const { error } = await supabaseAdmin
      .from("home_categories")
      .delete()
      .eq("id", id);

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ ok: true, deletedId: id });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Failed to delete category card.",
    });
  }
});
