export type UserRole = "user" | "admin";
export type WatermarkMode = "default" | "on" | "off";
export type UsageEventType = "open" | "upload" | "export";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  role: UserRole;
  watermark_free: boolean;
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
