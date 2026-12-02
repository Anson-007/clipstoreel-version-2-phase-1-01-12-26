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

const razorpayKeyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
const razorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";

const isPlaceholder = (val: string) =>
  !val ||
  val.includes("your_") ||
  val.includes("your-") ||
  val === "rzp_test_placeholder";

const razorpayConfigured =
  !isPlaceholder(razorpayKeyId) &&
  !isPlaceholder(razorpayKeySecret) &&
  (razorpayKeyId.startsWith("rzp_test_") ||
    razorpayKeyId.startsWith("rzp_live_"));

export const env = {
  PORT: Number(process.env.PORT || 4000),
  FRONTEND_URLS: frontendUrls,
  SUPABASE_URL: supabaseUrl,
  SUPABASE_ANON_KEY: supabaseAnonKey,
  SUPABASE_SERVICE_ROLE_KEY: supabaseServiceRoleKey,
  RAZORPAY_KEY_ID: razorpayKeyId,
  RAZORPAY_KEY_SECRET: razorpayKeySecret,
  RAZORPAY_WEBHOOK_SECRET: isPlaceholder(razorpayWebhookSecret)
    ? ""
    : razorpayWebhookSecret,
  RAZORPAY_CONFIGURED: razorpayConfigured,
  PRO_PACK_AMOUNT_PAISE: Number(process.env.PRO_PACK_AMOUNT_PAISE || 50000),
  PRO_PACK_CREDITS: Number(process.env.PRO_PACK_CREDITS || 13),
};
