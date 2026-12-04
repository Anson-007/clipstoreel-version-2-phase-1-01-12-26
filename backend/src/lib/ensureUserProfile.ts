import type { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "../config/supabase";
import { BASIC_PLAN_DEFAULTS } from "../config/plans";

export async function ensureUserProfile(user: User) {
  const { data: existing, error: selectErr } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (selectErr) {
    throw new Error(selectErr.message);
  }

  if (existing) {
    return;
  }

  const meta = (user.user_metadata || {}) as Record<string, unknown>;
  const fullName =
    typeof meta.full_name === "string"
      ? meta.full_name
      : typeof meta.name === "string"
        ? meta.name
        : "";
  const avatarUrl =
    typeof meta.avatar_url === "string"
      ? meta.avatar_url
      : typeof meta.picture === "string"
        ? meta.picture
        : "";

  const totalCredits =
    BASIC_PLAN_DEFAULTS.cleanCredits + BASIC_PLAN_DEFAULTS.watermarkedCredits;

  const { error: upsertErr } = await supabaseAdmin.from("profiles").upsert(
    {
      id: user.id,
      email: user.email || "",
      full_name: fullName,
      avatar_url: avatarUrl,
      role: "user",
      plan_tier: BASIC_PLAN_DEFAULTS.id,
      clean_credits: BASIC_PLAN_DEFAULTS.cleanCredits,
      watermarked_credits: BASIC_PLAN_DEFAULTS.watermarkedCredits,
      export_credits: totalCredits,
      draft_slots: BASIC_PLAN_DEFAULTS.draftSlots,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );

  if (upsertErr) {
    throw new Error(upsertErr.message);
  }
}
