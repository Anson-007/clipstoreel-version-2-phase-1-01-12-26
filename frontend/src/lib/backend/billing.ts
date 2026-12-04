import { apiFetch, ApiError } from "./apiClient";
import type { PaymentRecord, PlanTier } from "./types";

export interface ProPackInfo {
  id: string;
  name: string;
  amountPaise: number;
  amountInr: number;
  currency: string;
  cleanCreditsAdded: number;
  watermarkedCreditsReset: number;
  creditsAdded: number;
  draftSlots: number;
  unlocksProTemplates?: boolean;
}

export interface BillingPlanResponse {
  razorpayConfigured: boolean;
  pack: ProPackInfo;
  packs?: ProPackInfo[];
  payments: PaymentRecord[];
}

export interface CreateOrderResponse {
  orderId: string;
  planId: string;
  amount: number;
  currency: string;
  keyId: string;
  cleanCreditsAdded: number;
  watermarkedCreditsReset: number;
  creditsAdded: number;
}

export interface VerifyPaymentResponse {
  ok: boolean;
  alreadyProcessed: boolean;
  planTier: PlanTier;
  cleanCredits: number;
  watermarkedCredits: number;
  exportCredits: number;
  draftSlots: number;
}

export type ExportGateCode = "PRO_TEMPLATE_REQUIRED" | "NO_CREDITS";

export interface ExportCheckResult {
  allowed: boolean;
  code?: ExportGateCode;
  error?: string;
  showWatermark?: boolean;
  planTier?: PlanTier;
  cleanCredits?: number;
  watermarkedCredits?: number;
  remainingCredits?: number;
  isAdmin?: boolean;
}

export interface ExportConsumeResult {
  allowed: boolean;
  code?: ExportGateCode;
  error?: string;
  hadWatermark?: boolean;
  cleanCredits: number;
  watermarkedCredits: number;
  remainingCredits: number;
  planTier: PlanTier;
  isAdmin?: boolean;
}

export async function fetchBillingPlan(): Promise<BillingPlanResponse> {
  return apiFetch<BillingPlanResponse>("/api/billing/plan");
}

export async function createProOrder(
  planId: string = "pro",
): Promise<CreateOrderResponse> {
  return apiFetch<CreateOrderResponse>("/api/billing/create-order", {
    method: "POST",
    requireAuth: true,
    body: { planId },
  });
}

export async function verifyProPayment(params: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<VerifyPaymentResponse> {
  return apiFetch<VerifyPaymentResponse>("/api/billing/verify-payment", {
    method: "POST",
    requireAuth: true,
    body: params,
  });
}

export async function checkExportAccess(
  templateId: string,
): Promise<ExportCheckResult> {
  try {
    return await apiFetch<ExportCheckResult>("/api/exports/check", {
      method: "POST",
      requireAuth: true,
      body: { templateId },
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      return {
        allowed: false,
        code: (err.code as ExportGateCode) || "NO_CREDITS",
        error: err.message,
        planTier: (err.data?.planTier as PlanTier) || "basic",
        cleanCredits: Number(err.data?.cleanCredits ?? 0),
        watermarkedCredits: Number(err.data?.watermarkedCredits ?? 0),
        remainingCredits: Number(err.data?.remainingCredits ?? 0),
      };
    }
    throw err;
  }
}

export async function consumeExportCredit(
  templateId: string,
): Promise<ExportConsumeResult> {
  try {
    return await apiFetch<ExportConsumeResult>("/api/exports/consume", {
      method: "POST",
      requireAuth: true,
      body: { templateId },
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      return {
        allowed: false,
        code: (err.code as ExportGateCode) || "NO_CREDITS",
        error: err.message,
        planTier: (err.data?.planTier as PlanTier) || "basic",
        cleanCredits: Number(err.data?.cleanCredits ?? 0),
        watermarkedCredits: Number(err.data?.watermarkedCredits ?? 0),
        remainingCredits: Number(err.data?.remainingCredits ?? 0),
      };
    }
    throw err;
  }
}
