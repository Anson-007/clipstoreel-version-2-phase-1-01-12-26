const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(
  /\/+$/,
  "",
);

const ASSETS_BUCKET =
  process.env.NEXT_PUBLIC_TEMPLATE_ASSETS_BUCKET || "template-assets";

/**
 * Builds a public Supabase Storage URL for template assets.
 * Example: templateStorageUrl("doomsday-1/audio.mp3")
 * -> https://<project>.supabase.co/storage/v1/object/public/template-assets/doomsday-1/audio.mp3
 */
export function templateStorageUrl(relativePath: string): string {
  const cleaned = relativePath.replace(/^\/+/, "");
  if (!SUPABASE_URL) {
    return `/${cleaned}`;
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${ASSETS_BUCKET}/${cleaned}`;
}

/**
 * Generates an ordered array of default sample URLs stored in Supabase Storage.
 * Example: buildStorageDefaultMedia("doomsday-1", 8, "jpg")
 */
export function buildStorageDefaultMedia(
  folder: string,
  count: number,
  ext: "jpg" | "png" | "webp" | "mp4" = "jpg",
): string[] {
  const hash = ext === "mp4" ? "#video" : "#image";
  return Array.from(
    { length: count },
    (_, i) =>
      `${templateStorageUrl(`${folder}/defaults/${i + 1}.${ext}`)}${hash}`,
  );
}
