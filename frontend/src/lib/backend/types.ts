export type UserRole = "user" | "admin";
export type PlanTier = "basic" | "pro";
export type WatermarkMode = "default" | "on" | "off";
export type UsageEventType = "open" | "upload" | "export";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  role: UserRole;
  watermark_free: boolean;
  plan_tier?: PlanTier;
  export_credits?: number;
  draft_slots?: number;
  created_at: string;
  last_seen_at: string;
}

export interface AppSettings {
  id: number;
  default_watermark: boolean;
  updated_at: string;
}

export interface TemplateSetting {
  template_id: string;
  watermark_mode: WatermarkMode;
  is_active: boolean;
  is_premium?: boolean;
  category?: string | null;
  display_order?: number | null;
  updated_at: string;
}

export interface PublicTemplateSetting {
  is_active: boolean;
  is_premium: boolean;
  category: string | null;
  display_order: number | null;
}

export interface PaymentRecord {
  id: string;
  user_id?: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount_paise: number;
  currency: string;
  credits_added: number;
  status: "created" | "paid" | "failed";
  created_at: string;
  paid_at: string | null;
}
