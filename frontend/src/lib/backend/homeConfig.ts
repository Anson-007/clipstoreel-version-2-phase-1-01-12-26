"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "./apiClient";

export type AmbientIntensity = "subtle" | "medium" | "vivid";
export type SpotlightRedirectMode = "theme" | "category";

export interface HeroSpotlightConfig {
  id: number;
  enabled: boolean;
  slug: string;
  badge_text: string;
  title: string;
  subtitle: string;
  primary_color: string;
  secondary_color: string;
  ambient_intensity: AmbientIntensity;
  template_ids: string[];
  cycle_seconds: number;
  redirect_mode: SpotlightRedirectMode;
  redirect_category: string | null;
  updated_at: string;
}

export interface HomeCategoryItem {
  id: string;
  label: string;
  target_category: string;
  thumbnail_url: string;
  accent_color: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface HomeConfigResponse {
  spotlight: HeroSpotlightConfig;
  categories: HomeCategoryItem[];
}

export const DEFAULT_HERO_SPOTLIGHT: HeroSpotlightConfig = {
  id: 1,
  enabled: false,
  slug: "avengers-doomsday",
  badge_text: "DOOMSDAY DROP",
  title: "Avengers: Doomsday",
  subtitle: "Beat-synced green-aura edits & viral cuts ready in seconds.",
  primary_color: "#10b981",
  secondary_color: "#059669",
  ambient_intensity: "medium",
  template_ids: [],
  cycle_seconds: 3.5,
  redirect_mode: "theme",
  redirect_category: null,
  updated_at: "",
};

let cachedPublicConfig: HomeConfigResponse | null = null;
let inflightPublicPromise: Promise<HomeConfigResponse> | null = null;

export async function fetchPublicHomeConfig(
  forceRefresh: boolean = false,
): Promise<HomeConfigResponse> {
  if (!forceRefresh && cachedPublicConfig) {
    return cachedPublicConfig;
  }

  if (!forceRefresh && inflightPublicPromise) {
    return inflightPublicPromise;
  }

  inflightPublicPromise = apiFetch<HomeConfigResponse>("/api/home-config")
    .then((data) => {
      cachedPublicConfig = data;
      return data;
    })
    .finally(() => {
      inflightPublicPromise = null;
    });

  return inflightPublicPromise;
}

export function invalidatePublicHomeConfigCache(): void {
  cachedPublicConfig = null;
}

export function useHomeConfig() {
  const [config, setConfig] = useState<HomeConfigResponse | null>(
    cachedPublicConfig,
  );
  const [loading, setLoading] = useState<boolean>(!cachedPublicConfig);

  useEffect(() => {
    let active = true;
    fetchPublicHomeConfig()
      .then((res) => {
        if (active) {
          setConfig(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setConfig({
            spotlight: DEFAULT_HERO_SPOTLIGHT,
            categories: [],
          });
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return {
    spotlight: config?.spotlight ?? null,
    categories: config?.categories ?? [],
    loading,
  };
}

// ==========================================
// ADMIN API HELPERS
// ==========================================

export async function fetchAdminHomeConfig(): Promise<HomeConfigResponse> {
  return apiFetch<HomeConfigResponse>("/api/admin/home-config", {
    requireAuth: true,
  });
}

export async function saveHeroSpotlight(payload: {
  enabled: boolean;
  slug: string;
  badgeText: string;
  title: string;
  subtitle: string;
  primaryColor: string;
  secondaryColor: string;
  ambientIntensity: AmbientIntensity;
  templateIds: string[];
  cycleSeconds: number;
  redirectMode: SpotlightRedirectMode;
  redirectCategory: string | null;
}): Promise<HeroSpotlightConfig> {
  const res = await apiFetch<{ spotlight: HeroSpotlightConfig }>(
    "/api/admin/home-config/spotlight",
    {
      method: "PUT",
      requireAuth: true,
      body: payload,
    },
  );
  invalidatePublicHomeConfigCache();
  return res.spotlight;
}

export async function createHomeCategory(payload: {
  label: string;
  targetCategory: string;
  thumbnailUrl: string;
  accentColor: string;
  displayOrder: number;
  isActive: boolean;
}): Promise<HomeCategoryItem> {
  const res = await apiFetch<{ category: HomeCategoryItem }>(
    "/api/admin/home-config/categories",
    {
      method: "POST",
      requireAuth: true,
      body: payload,
    },
  );
  invalidatePublicHomeConfigCache();
  return res.category;
}

export async function updateHomeCategory(
  id: string,
  payload: {
    label?: string;
    targetCategory?: string;
    thumbnailUrl?: string;
    accentColor?: string;
    displayOrder?: number;
    isActive?: boolean;
  },
): Promise<HomeCategoryItem> {
  const res = await apiFetch<{ category: HomeCategoryItem }>(
    `/api/admin/home-config/categories/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      requireAuth: true,
      body: payload,
    },
  );
  invalidatePublicHomeConfigCache();
  return res.category;
}

export async function deleteHomeCategory(id: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(
    `/api/admin/home-config/categories/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      requireAuth: true,
    },
  );
  invalidatePublicHomeConfigCache();
}

export async function uploadHomeCategoryImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (JPG, PNG, or WebP).");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be under 5 MB.");
  }

  const extFromName = file.name.split(".").pop()?.toLowerCase() || "";
  const extFromMime = file.type.split("/")[1]?.toLowerCase() || "jpg";
  const extension = ["jpg", "jpeg", "png", "webp", "avif"].includes(extFromName)
    ? extFromName
    : extFromMime === "jpeg"
      ? "jpg"
      : extFromMime;

  const uploadPlan = await apiFetch<{
    path: string;
    signedUrl: string;
    token: string;
    publicUrl: string;
  }>("/api/admin/home-config/upload-url", {
    method: "POST",
    requireAuth: true,
    body: { extension },
  });

  const putRes = await fetch(uploadPlan.signedUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "image/jpeg",
      "x-upsert": "true",
    },
    body: file,
  });

  if (!putRes.ok) {
    throw new Error("Failed to upload cover image to storage.");
  }

  return uploadPlan.publicUrl;
}
