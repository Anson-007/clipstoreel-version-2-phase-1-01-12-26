import crypto from "crypto";
import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";
import { requireAuth } from "../middleware/auth";

export const draftsRouter = Router();

const BUCKET = "user-drafts";
const SIGNED_READ_TTL_SECONDS = 60 * 60; // 1 hour
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface DraftProfileAccess {
  canUseDrafts: boolean;
  maxSlots: number;
  isAdmin: boolean;
  planTier: "basic" | "pro";
}

async function getDraftAccess(userId: string): Promise<DraftProfileAccess> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("role, plan_tier, draft_slots")
    .eq("id", userId)
    .single();

  if (error || !data) {
    throw new Error(error?.message || "User profile not found.");
  }

  const isAdmin = data.role === "admin";
  const planTier: "basic" | "pro" = data.plan_tier === "pro" ? "pro" : "basic";
  const canUseDrafts = isAdmin || planTier === "pro";
  const maxSlots = canUseDrafts
    ? Math.max(Number(data.draft_slots ?? 0), 2)
    : 0;

  return { canUseDrafts, maxSlots, isAdmin, planTier };
}

function sanitizeKey(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
  return cleaned || "file";
}

function sanitizeExt(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 8);
  return cleaned || "bin";
}

function isOwnedStoragePath(userId: string, p: unknown): p is string {
  return (
    typeof p === "string" &&
    p.startsWith(`${userId}/`) &&
    !p.includes("..") &&
    !p.startsWith("/")
  );
}

draftsRouter.use(requireAuth);

// GET /api/drafts — list user's saved drafts + slot quota
draftsRouter.get("/", async (req, res) => {
  const userId = req.user!.id;

  try {
    const [access, draftsRes] = await Promise.all([
      getDraftAccess(userId),
      supabaseAdmin
        .from("drafts")
        .select(
          "id, template_id, title, thumbnail_path, storage_paths, created_at, updated_at",
        )
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
    ]);

    if (draftsRes.error) {
      res.status(500).json({ error: draftsRes.error.message });
      return;
    }

    const rows = draftsRes.data || [];
    const thumbPaths: string[] = rows
      .map((r) => r.thumbnail_path)
      .filter((p): p is string => isOwnedStoragePath(userId, p));

    const signedThumbMap: Record<string, string> = {};
    if (thumbPaths.length > 0) {
      const { data: signedList } = await supabaseAdmin.storage
        .from(BUCKET)
        .createSignedUrls(thumbPaths, SIGNED_READ_TTL_SECONDS);

      for (const item of signedList || []) {
        if (item.path && item.signedUrl) {
          signedThumbMap[item.path] = item.signedUrl;
        }
      }
    }

    const drafts = rows.map((row) => ({
      id: row.id,
      template_id: row.template_id,
      title: row.title,
      thumbnail_path: row.thumbnail_path,
      thumbnail_url: row.thumbnail_path
        ? signedThumbMap[row.thumbnail_path] || null
        : null,
      media_count: Array.isArray(row.storage_paths)
        ? row.storage_paths.length
        : 0,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));

    res.json({
      canUseDrafts: access.canUseDrafts,
      planTier: access.planTier,
      maxSlots: access.maxSlots,
      usedSlots: drafts.length,
      drafts,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to load drafts.",
    });
  }
});

// GET /api/drafts/:id — load one draft + fresh signed URLs for all private media
draftsRouter.get("/:id", async (req, res) => {
  const userId = req.user!.id;
  const draftId = String(req.params.id || "").trim();

  if (!UUID_REGEX.test(draftId)) {
    res.status(400).json({ error: "Invalid draft ID." });
    return;
  }

  try {
    const { data: draft, error } = await supabaseAdmin
      .from("drafts")
      .select("*")
      .eq("id", draftId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    if (!draft) {
      res.status(404).json({ error: "Draft not found." });
      return;
    }

    const allPaths = new Set<string>();
    if (Array.isArray(draft.storage_paths)) {
      for (const p of draft.storage_paths) {
        if (isOwnedStoragePath(userId, p)) allPaths.add(p);
      }
    }
    if (isOwnedStoragePath(userId, draft.thumbnail_path)) {
      allPaths.add(draft.thumbnail_path);
    }

    const signedUrls: Record<string, string> = {};
    const pathList = Array.from(allPaths);
    if (pathList.length > 0) {
      const { data: signedList, error: signErr } = await supabaseAdmin.storage
        .from(BUCKET)
        .createSignedUrls(pathList, SIGNED_READ_TTL_SECONDS);

      if (signErr) {
        res.status(500).json({ error: signErr.message });
        return;
      }

      for (const item of signedList || []) {
        if (item.path && item.signedUrl) {
          signedUrls[item.path] = item.signedUrl;
        }
      }
    }

    res.json({
      draft,
      signedUrls,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to load draft.",
    });
  }
});

// POST /api/drafts/upload-urls — issue direct-to-Storage signed upload URLs
draftsRouter.post("/upload-urls", async (req, res) => {
  const userId = req.user!.id;
  const rawDraftId =
    typeof req.body?.draftId === "string" ? req.body.draftId.trim() : "";
  const files = Array.isArray(req.body?.files) ? req.body.files : [];

  if (files.length === 0 || files.length > 40) {
    res
      .status(400)
      .json({ error: "Provide between 1 and 40 files to upload." });
    return;
  }

  try {
    const access = await getDraftAccess(userId);
    if (!access.canUseDrafts) {
      res.status(403).json({
        code: "PRO_DRAFTS_REQUIRED",
        error: "Upgrade to the ₹500 Pro Pack to save up to 2 cloud drafts.",
      });
      return;
    }

    const draftId = UUID_REGEX.test(rawDraftId)
      ? rawDraftId
      : crypto.randomUUID();

    // Check if updating an existing draft or creating a new slot
    const { data: existingList, error: listErr } = await supabaseAdmin
      .from("drafts")
      .select("id, template_id, title, updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (listErr) {
      res.status(500).json({ error: listErr.message });
      return;
    }

    const existingDrafts = existingList || [];
    const isUpdatingExisting = existingDrafts.some((d) => d.id === draftId);

    if (!isUpdatingExisting && existingDrafts.length >= access.maxSlots) {
      res.status(403).json({
        code: "DRAFT_LIMIT_REACHED",
        error: `You can save up to ${access.maxSlots} drafts. Delete one existing draft to save a new one.`,
        maxSlots: access.maxSlots,
        drafts: existingDrafts,
      });
      return;
    }

    const uploads: {
      key: string;
      path: string;
      signedUrl: string;
      token: string;
    }[] = [];

    for (const file of files) {
      const key = sanitizeKey(String(file?.key || "media"));
      const ext = sanitizeExt(String(file?.extension || "jpg"));
      const uniqueSuffix = `${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
      const path = `${userId}/${draftId}/${key}_${uniqueSuffix}.${ext}`;

      const { data, error } = await supabaseAdmin.storage
        .from(BUCKET)
        .createSignedUploadUrl(path);

      if (error || !data?.signedUrl) {
        res.status(500).json({
          error: error?.message || "Failed to generate signed upload URL.",
        });
        return;
      }

      uploads.push({
        key: String(file?.key || key),
        path,
        signedUrl: data.signedUrl,
        token: data.token,
      });
    }

    res.json({
      draftId,
      uploads,
    });
  } catch (err) {
    res.status(500).json({
      error:
        err instanceof Error ? err.message : "Failed to prepare draft uploads.",
    });
  }
});

// POST /api/drafts — save (create or update) draft metadata & clean up orphaned files
draftsRouter.post("/", async (req, res) => {
  const userId = req.user!.id;
  const rawId = typeof req.body?.id === "string" ? req.body.id.trim() : "";
  const templateId = String(req.body?.templateId || "").trim();
  const title = String(req.body?.title || "")
    .trim()
    .slice(0, 120);
  const stateJson = req.body?.stateJson;
  const rawStoragePaths: unknown[] = Array.isArray(req.body?.storagePaths)
    ? req.body.storagePaths
    : [];
  const rawThumbnailPath =
    typeof req.body?.thumbnailPath === "string" && req.body.thumbnailPath.trim()
      ? req.body.thumbnailPath.trim()
      : null;

  if (!templateId || !title || !stateJson || typeof stateJson !== "object") {
    res.status(400).json({
      error: "templateId, title, and stateJson object are required.",
    });
    return;
  }

  const storagePaths: string[] = Array.from(
    new Set<string>(
      rawStoragePaths.filter((p): p is string => isOwnedStoragePath(userId, p)),
    ),
  );

  const thumbnailPath: string | null = isOwnedStoragePath(
    userId,
    rawThumbnailPath,
  )
    ? rawThumbnailPath
    : null;

  try {
    const access = await getDraftAccess(userId);
    if (!access.canUseDrafts) {
      res.status(403).json({
        code: "PRO_DRAFTS_REQUIRED",
        error: "Upgrade to the ₹500 Pro Pack to save up to 2 cloud drafts.",
      });
      return;
    }

    const { data: existingList, error: listErr } = await supabaseAdmin
      .from("drafts")
      .select(
        "id, template_id, title, storage_paths, thumbnail_path, updated_at",
      )
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (listErr) {
      res.status(500).json({ error: listErr.message });
      return;
    }

    const existingDrafts = existingList || [];
    const existingRow = UUID_REGEX.test(rawId)
      ? existingDrafts.find((d) => d.id === rawId) || null
      : null;

    if (!existingRow && existingDrafts.length >= access.maxSlots) {
      res.status(403).json({
        code: "DRAFT_LIMIT_REACHED",
        error: `You can save up to ${access.maxSlots} drafts. Delete one existing draft to save a new one.`,
        maxSlots: access.maxSlots,
        drafts: existingDrafts.map((d) => ({
          id: d.id,
          template_id: d.template_id,
          title: d.title,
          updated_at: d.updated_at,
        })),
      });
      return;
    }

    const nowIso = new Date().toISOString();
    let savedDraft: Record<string, unknown> | null = null;

    if (existingRow) {
      const { data, error } = await supabaseAdmin
        .from("drafts")
        .update({
          template_id: templateId,
          title,
          state_json: stateJson,
          storage_paths: storagePaths,
          thumbnail_path: thumbnailPath,
          updated_at: nowIso,
        })
        .eq("id", existingRow.id)
        .eq("user_id", userId)
        .select("*")
        .single();

      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }
      savedDraft = data;

      // Remove any old files no longer referenced by this draft
      const keptSet = new Set<string>(storagePaths);
      if (thumbnailPath) keptSet.add(thumbnailPath);

      const oldPaths = new Set<string>();
      if (Array.isArray(existingRow.storage_paths)) {
        for (const p of existingRow.storage_paths) {
          if (isOwnedStoragePath(userId, p)) oldPaths.add(p);
        }
      }
      if (isOwnedStoragePath(userId, existingRow.thumbnail_path)) {
        oldPaths.add(existingRow.thumbnail_path);
      }

      const orphaned = Array.from(oldPaths).filter((p) => !keptSet.has(p));
      if (orphaned.length > 0) {
        void supabaseAdmin.storage.from(BUCKET).remove(orphaned);
      }
    } else {
      const draftId = UUID_REGEX.test(rawId) ? rawId : crypto.randomUUID();
      const { data, error } = await supabaseAdmin
        .from("drafts")
        .insert({
          id: draftId,
          user_id: userId,
          template_id: templateId,
          title,
          state_json: stateJson,
          storage_paths: storagePaths,
          thumbnail_path: thumbnailPath,
          created_at: nowIso,
          updated_at: nowIso,
        })
        .select("*")
        .single();

      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }
      savedDraft = data;
    }

    res.json({
      ok: true,
      draft: savedDraft,
      usedSlots: existingRow
        ? existingDrafts.length
        : existingDrafts.length + 1,
      maxSlots: access.maxSlots,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to save draft.",
    });
  }
});

// DELETE /api/drafts/:id — delete draft row and purge all its Storage files
draftsRouter.delete("/:id", async (req, res) => {
  const userId = req.user!.id;
  const draftId = String(req.params.id || "").trim();

  if (!UUID_REGEX.test(draftId)) {
    res.status(400).json({ error: "Invalid draft ID." });
    return;
  }

  try {
    const { data: existing, error: fetchErr } = await supabaseAdmin
      .from("drafts")
      .select("id, storage_paths, thumbnail_path")
      .eq("id", draftId)
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchErr) {
      res.status(500).json({ error: fetchErr.message });
      return;
    }

    if (!existing) {
      res.status(404).json({ error: "Draft not found." });
      return;
    }

    const toDelete = new Set<string>();
    if (Array.isArray(existing.storage_paths)) {
      for (const p of existing.storage_paths) {
        if (isOwnedStoragePath(userId, p)) toDelete.add(p);
      }
    }
    if (isOwnedStoragePath(userId, existing.thumbnail_path)) {
      toDelete.add(existing.thumbnail_path);
    }

    if (toDelete.size > 0) {
      const { error: storageErr } = await supabaseAdmin.storage
        .from(BUCKET)
        .remove(Array.from(toDelete));
      if (storageErr) {
        console.warn(
          "[drafts] Failed to purge storage files:",
          storageErr.message,
        );
      }
    }

    const { error: delErr } = await supabaseAdmin
      .from("drafts")
      .delete()
      .eq("id", draftId)
      .eq("user_id", userId);

    if (delErr) {
      res.status(500).json({ error: delErr.message });
      return;
    }

    res.json({ ok: true, deletedId: draftId });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to delete draft.",
    });
  }
});
