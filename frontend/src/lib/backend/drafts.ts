import { apiFetch, ApiError } from "./apiClient";
import { getSupabaseClient } from "./supabaseClient";
import type { PlanTier } from "./types";

export interface DraftSlotState {
  index: number;
  isUserUploaded: boolean;
  storagePath?: string | null;
  mediaKind?: "image" | "video";
}

export interface DraftStateJson {
  version: 1;
  resolution: "1080p" | "2k" | "4k";
  repeatUserPhotos: boolean;
  slots: DraftSlotState[];
  outro: {
    styleType: string;
    logoPath: string | null;
    bgPath: string | null;
    contactText: string;
    socialHandle: string;
    customBgColor: string;
    gradientIndex: number;
    transitionType: string;
    logoAnim: string;
    textAnim: string;
    animSpeed: number;
    contactTextSize: number;
    socialTextSize: number;
    logoScaleMultiplier: number;
    logoOffsetY: number;
    bgDimOpacity: number;
  };
  customTextValues?: Record<string, string>;
  featureVideo?: {
    isRemoved?: boolean;
    storagePath?: string | null;
  };
}

export interface DraftSummary {
  id: string;
  template_id: string;
  title: string;
  thumbnail_path: string | null;
  thumbnail_url: string | null;
  media_count: number;
  created_at: string;
  updated_at: string;
}

export interface DraftLimitItem {
  id: string;
  template_id: string;
  title: string;
  updated_at: string;
}

export interface DraftListResponse {
  canUseDrafts: boolean;
  planTier: PlanTier;
  maxSlots: number;
  usedSlots: number;
  drafts: DraftSummary[];
}

export interface DraftDetail {
  id: string;
  user_id: string;
  template_id: string;
  title: string;
  state_json: DraftStateJson;
  storage_paths: string[];
  thumbnail_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface DraftDetailResponse {
  draft: DraftDetail;
  signedUrls: Record<string, string>;
}

export interface SignedUploadTarget {
  key: string;
  path: string;
  signedUrl: string;
  token: string;
}

export interface UploadUrlsResponse {
  draftId: string;
  uploads: SignedUploadTarget[];
}

export interface SaveDraftResponse {
  ok: boolean;
  draft: DraftDetail;
  usedSlots: number;
  maxSlots: number;
}

export function getExtensionFromMime(mime: string, fallback = "jpg"): string {
  const m = (mime || "").toLowerCase();
  if (m.includes("jpeg") || m.includes("jpg")) return "jpg";
  if (m.includes("png")) return "png";
  if (m.includes("webp")) return "webp";
  if (m.includes("gif")) return "gif";
  if (m.includes("mp4")) return "mp4";
  if (m.includes("webm")) return "webm";
  if (m.includes("quicktime") || m.includes("mov")) return "mov";
  if (m.includes("m4v")) return "m4v";
  return fallback;
}

export async function listDrafts(): Promise<DraftListResponse> {
  return apiFetch<DraftListResponse>("/api/drafts", { requireAuth: true });
}

export async function getDraftById(
  draftId: string,
): Promise<DraftDetailResponse> {
  return apiFetch<DraftDetailResponse>(
    `/api/drafts/${encodeURIComponent(draftId)}`,
    { requireAuth: true },
  );
}

export async function requestDraftUploadUrls(params: {
  draftId?: string | null;
  files: { key: string; extension: string }[];
}): Promise<UploadUrlsResponse> {
  return apiFetch<UploadUrlsResponse>("/api/drafts/upload-urls", {
    method: "POST",
    requireAuth: true,
    body: {
      ...(params.draftId ? { draftId: params.draftId } : {}),
      files: params.files,
    },
  });
}

export async function uploadBlobToDraftStorage(
  target: SignedUploadTarget,
  blob: Blob,
): Promise<void> {
  const supabase = getSupabaseClient();
  const contentType = blob.type || "application/octet-stream";

  if (supabase) {
    const { error } = await supabase.storage
      .from("user-drafts")
      .uploadToSignedUrl(target.path, target.token, blob, { contentType });
    if (error) {
      throw new Error(error.message || "Failed to upload draft file.");
    }
    return;
  }

  const res = await fetch(target.signedUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: blob,
  });
  if (!res.ok) {
    throw new Error(`Storage upload failed (${res.status})`);
  }
}

export async function saveDraftMetadata(params: {
  id?: string | null;
  templateId: string;
  title: string;
  stateJson: DraftStateJson;
  storagePaths: string[];
  thumbnailPath: string | null;
}): Promise<SaveDraftResponse> {
  return apiFetch<SaveDraftResponse>("/api/drafts", {
    method: "POST",
    requireAuth: true,
    body: {
      ...(params.id ? { id: params.id } : {}),
      templateId: params.templateId,
      title: params.title,
      stateJson: params.stateJson,
      storagePaths: params.storagePaths,
      thumbnailPath: params.thumbnailPath,
    },
  });
}

export async function deleteDraft(draftId: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(
    `/api/drafts/${encodeURIComponent(draftId)}`,
    {
      method: "DELETE",
      requireAuth: true,
    },
  );
}

export function extractDraftErrorCode(err: unknown): {
  code?: "PRO_DRAFTS_REQUIRED" | "DRAFT_LIMIT_REACHED";
  maxSlots?: number;
  drafts?: DraftLimitItem[];
  message: string;
} {
  if (err instanceof ApiError) {
    const code =
      err.code === "PRO_DRAFTS_REQUIRED" || err.code === "DRAFT_LIMIT_REACHED"
        ? err.code
        : undefined;
    const maxSlots =
      typeof err.data?.maxSlots === "number" ? err.data.maxSlots : undefined;
    const drafts = Array.isArray(err.data?.drafts)
      ? (err.data.drafts as DraftLimitItem[])
      : undefined;
    return { code, maxSlots, drafts, message: err.message };
  }
  return {
    message: err instanceof Error ? err.message : "Failed to save draft.",
  };
}
