import { env } from "./env";

export interface PlanPackConfig {
  id: string;
  name: string;
  amountPaise: number;
  amountInr: number;
  currency: "INR";
  cleanCreditsAdded: number;
  watermarkedCreditsReset: number;
  creditsAdded: number;
  draftSlots: number;
  unlocksProTemplates: boolean;
}

export const BASIC_PLAN_DEFAULTS = {
  id: "basic",
  cleanCredits: 2,
  watermarkedCredits: 3,
  draftSlots: 0,
} as const;

const proCleanCredits = 10;
const proWatermarkedReset = 3;

export const PLAN_PACKS: Record<string, PlanPackConfig> = {
  pro: {
    id: "pro",
    name: "Pro Pack",
    amountPaise: env.PRO_PACK_AMOUNT_PAISE,
    amountInr: Math.round(env.PRO_PACK_AMOUNT_PAISE / 100),
    currency: "INR",
    cleanCreditsAdded: proCleanCredits,
    watermarkedCreditsReset: proWatermarkedReset,
    creditsAdded: proCleanCredits + proWatermarkedReset,
    draftSlots: 2,
    unlocksProTemplates: true,
  },
};

export function getPlanPack(planId?: string | null): PlanPackConfig | null {
  const key = String(planId || "pro")
    .trim()
    .toLowerCase();
  return PLAN_PACKS[key] || null;
}

export function listPlanPacks(): PlanPackConfig[] {
  return Object.values(PLAN_PACKS);
}
