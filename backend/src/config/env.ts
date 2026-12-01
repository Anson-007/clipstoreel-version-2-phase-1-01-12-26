import "dotenv/config";

const supabaseUrl = process.env.SUPABASE_URL?.trim() || "";
const supabaseAnonKey =
  process.env.SUPABASE_ANON_KEY?.trim() ||
  process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
  "";
const supabaseServiceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.SUPABASE_SECRET_KEY?.trim() ||
  "";

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error(
    "[env] Missing required SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env",
  );
  process.exit(1);
}

const frontendUrls = (process.env.FRONTEND_URLS || "http://localhost:3000")
  .split(",")
  .map((u) => u.trim())
  .filter(Boolean);

export const env = {
  PORT: Number(process.env.PORT || 4000),
  FRONTEND_URLS: frontendUrls,
  SUPABASE_URL: supabaseUrl,
  SUPABASE_ANON_KEY: supabaseAnonKey,
  SUPABASE_SERVICE_ROLE_KEY: supabaseServiceRoleKey,
};
