import type { PublicTemplateSetting } from "../lib/backend/types";
import type { TemplateCategory, TemplateItem } from "./templates";

export const TARGET_CATEGORIES: TemplateCategory[] = [
  "Products",
  "Harry Potter",
  "Avengers Doomsday",
  "Christmas",
  "New Year",
  "Fan Edits",
  "Food",
  "Yoga",
  "Interior Designing",
  "Traveling",
];

export const ALL_TEMPLATE_CATEGORIES: TemplateCategory[] = [
  ...TARGET_CATEGORIES,
  "Trends",
  "Beat Sync",
  "Velocity",
  "Cinematic",
  "Minimal",
  "Gym",
];

// Option A filter bar for /trends
export const TRENDS_FILTER_CATEGORIES: ("All" | TemplateCategory)[] = [
  "All",
  "Trends",
  ...TARGET_CATEGORIES,
];

const VALID_CATEGORY_SET = new Set<string>(ALL_TEMPLATE_CATEGORIES);

export function isValidTemplateCategory(
  value: string,
): value is TemplateCategory {
  return VALID_CATEGORY_SET.has(value);
}

/**
 * Merges live Supabase template_settings (visibility, Pro tier, category override, display order)
 * onto static template definitions.
 */
export function applyLiveTemplateSettings(
  templates: TemplateItem[],
  settings: Record<string, PublicTemplateSetting>,
): TemplateItem[] {
  const mapped = templates
    .filter((tpl) => settings[tpl.id]?.is_active !== false)
    .map((tpl, index) => {
      const live = settings[tpl.id];
      const nextCategory =
        live?.category && isValidTemplateCategory(live.category)
          ? live.category
          : tpl.category;
      const nextIsPremium =
        typeof live?.is_premium === "boolean"
          ? live.is_premium
          : Boolean(tpl.isPremium);
      const order =
        typeof live?.display_order === "number" ? live.display_order : null;

      return {
        item: {
          ...tpl,
          category: nextCategory,
          isPremium: nextIsPremium,
        },
        order,
        index,
      };
    });

  mapped.sort((a, b) => {
    if (a.order !== null && b.order !== null) return a.order - b.order;
    if (a.order !== null) return -1;
    if (b.order !== null) return 1;
    return a.index - b.index;
  });

  return mapped.map((m) => m.item);
}

/**
 * Supabase Storage CDN helpers for all 46 upcoming templates (public bucket: `template-assets`).
 * Example path inside bucket: `<slug>/thumbnail.png`, `<slug>/preview.mp4`, `<slug>/audio.mp3`, `<slug>/defaults/1.jpg`
 */
const SUPABASE_BASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(
  /\/+$/,
  "",
);

export function getTemplateAssetUrl(bucketPath: string): string {
  const clean = bucketPath.replace(/^\/+/, "");
  if (!SUPABASE_BASE_URL) return `/${clean}`;
  return `${SUPABASE_BASE_URL}/storage/v1/object/public/template-assets/${clean}`;
}

export function buildRemoteDefaultPhotos(
  slug: string,
  count: number,
): string[] {
  return Array.from({ length: count }, (_, i) =>
    getTemplateAssetUrl(`${slug}/defaults/${i + 1}.jpg`),
  );
}

export function buildRemoteDefaultVideos(
  slug: string,
  count: number,
): string[] {
  return Array.from(
    { length: count },
    (_, i) => `${getTemplateAssetUrl(`${slug}/defaults/${i + 1}.mp4`)}#video`,
  );
}
