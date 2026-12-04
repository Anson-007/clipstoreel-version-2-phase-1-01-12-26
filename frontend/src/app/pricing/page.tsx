"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Receipt,
  Shield,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { BrandLogo } from "../../components/BrandLogo";
import { UserAccountMenu } from "../../components/UserAccountMenu";
import { UpgradeProModal } from "../../components/UpgradeProModal";
import {
  fetchBillingPlan,
  type BillingPlanResponse,
} from "../../lib/backend/billing";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PricingPage() {
  const { user, profile, signInWithGoogle } = useAuth();
  const [planData, setPlanData] = useState<BillingPlanResponse | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const loadPlan = () => {
    fetchBillingPlan()
      .then((res) => setPlanData(res))
      .catch(() => {});
  };

  useEffect(() => {
    loadPlan();
  }, [
    user?.id,
    profile?.clean_credits,
    profile?.watermarked_credits,
    profile?.export_credits,
  ]);

  const pack = planData?.pack || {
    id: "pro",
    name: "Pro Pack",
    amountPaise: 50000,
    amountInr: 500,
    currency: "INR",
    cleanCreditsAdded: 10,
    watermarkedCreditsReset: 3,
    creditsAdded: 13,
    draftSlots: 2,
  };

  const isAdmin = profile?.role === "admin";
  const planTier = String(profile?.plan_tier || "basic");
  const isPaid = planTier !== "basic";
  const cleanCredits = Math.max(0, Number(profile?.clean_credits ?? 2));
  const watermarkedCredits = Math.max(
    0,
    Number(profile?.watermarked_credits ?? 3),
  );
  const payments = planData?.payments || [];

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-800 font-sans selection:bg-purple-500/20 selection:text-purple-950">
      <UpgradeProModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        reason="upgrade"
        planId={pack.id || "pro"}
        onSuccess={() => {
          setShowUpgradeModal(false);
          loadPlan();
        }}
      />

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link href="/" className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <span className="hidden sm:inline-block h-5 w-px bg-slate-200" />
              <span className="hidden sm:inline text-xs font-bold text-slate-500 uppercase tracking-wider">
                Pricing
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <UserAccountMenu />
            <Link
              href="/trends"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-purple-600 text-white text-xs font-bold py-2 px-4 transition-colors"
            >
              Browse Templates
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* HERO */}
        <section className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Simple One-Time Packs &bull; Zero Recurring Subscriptions
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            Start Free. Go{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500">
              Pro
            </span>{" "}
            When You&apos;re Ready.
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Preview every template—including Pro templates—with your own photos
            first. Upgrade only when you want watermark-free exports and more
            credits.
          </p>

          {user && (
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 mt-3 px-4 py-2 rounded-2xl bg-white border border-slate-200 shadow-sm text-xs">
              <span className="font-semibold text-slate-500">
                Your Account:
              </span>
              {isAdmin ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-800 border border-purple-200">
                  <Shield className="w-2.5 h-2.5 text-purple-600" />
                  Admin
                </span>
              ) : isPaid ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-200">
                  <Crown className="w-2.5 h-2.5 fill-amber-500" />
                  {planTier.toUpperCase()}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-100 text-slate-700">
                  Basic
                </span>
              )}

              {isAdmin ? (
                <span className="font-black text-slate-900 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  Unlimited exports
                </span>
              ) : (
                <span className="font-black text-slate-900 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-emerald-700">{cleanCredits} Clean</span>
                  <span className="text-slate-300">&bull;</span>
                  <span className="text-amber-700">
                    {watermarkedCredits} Watermarked
                  </span>
                </span>
              )}
            </div>
          )}
        </section>

        {/* PRICING CARDS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* BASIC — TINTED BRAND SURFACE */}
          <div className="relative rounded-3xl bg-gradient-to-br from-indigo-50/90 via-purple-50/60 to-fuchsia-50/50 border-2 border-purple-200/90 p-7 shadow-lg shadow-purple-500/5 flex flex-col justify-between space-y-6 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-600" />
            <div className="absolute -bottom-20 -right-20 w-56 h-56 bg-purple-300/25 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-white/95 border border-purple-200 text-purple-700 text-xs font-black uppercase tracking-wide shadow-sm">
                  Basic
                </span>
                <span className="text-xs font-bold text-purple-600/80">
                  Free Forever
                </span>
              </div>

              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-950">₹0</span>
                  <span className="text-xs font-semibold text-slate-500">
                    / account
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">
                  Try beat-synced templates risk-free before upgrading.
                </p>
              </div>

              <ul className="space-y-3 pt-2 text-xs text-slate-700">
                {[
                  "2 Watermark-Free Exports included free on signup",
                  "+3 Bonus Watermarked Exports (5 total free exports)",
                  "Access to all Free templates + live preview on Pro templates",
                  "Unlimited watermark-free exports in Custom Studio (/studio)",
                  "Instant in-browser GPU rendering (1080p, 2K & 4K)",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="mt-0.5 h-4 w-4 rounded-full bg-purple-100 border border-purple-200/80 text-purple-700 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    <span className="font-semibold text-slate-700">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10">
              {user ? (
                <Link
                  href="/trends"
                  className="block w-full py-3.5 rounded-xl bg-slate-900 hover:bg-purple-700 text-white text-xs font-bold text-center shadow-md transition-colors"
                >
                  Explore Free Templates
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-purple-700 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
                >
                  Sign In Free with Google
                </button>
              )}
            </div>
          </div>

          {/* PRO PACK */}
          <div className="relative rounded-3xl bg-slate-950 text-white border-2 border-amber-400/70 p-7 shadow-2xl shadow-amber-500/10 flex flex-col justify-between space-y-6 overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/20 rounded-full blur-[90px] pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-black uppercase tracking-wide">
                  <Crown className="w-3.5 h-3.5 fill-slate-950" />
                  {pack.name}
                </span>
                <span className="text-[11px] font-bold text-amber-300">
                  Most Popular
                </span>
              </div>

              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-white">
                    ₹{pack.amountInr}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    one-time pack
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  {pack.creditsAdded} total exports, all Pro templates, and
                  cloud drafts — no subscription.
                </p>
              </div>

              <ul className="space-y-3 pt-2 text-xs text-slate-200">
                {[
                  `${pack.cleanCreditsAdded} Watermark-Free Exports (stacks on any unused clean credits)`,
                  `+${pack.watermarkedCreditsReset} Bonus Watermarked Exports after clean credits run out (${pack.creditsAdded} total)`,
                  "Unlock exporting on every Pro template across all 10 categories",
                  `Save up to ${pack.draftSlots} private cloud drafts to resume editing anytime`,
                  "One-time payment via UPI, Cards, or NetBanking — zero auto-debit",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="mt-0.5 h-4 w-4 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    <span className="font-medium">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 space-y-2">
              <button
                type="button"
                onClick={() => setShowUpgradeModal(true)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:from-amber-300 hover:to-rose-500 text-white text-xs font-black shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Crown className="w-4 h-4" />
                {isPaid
                  ? `Top Up +${pack.cleanCreditsAdded} Clean Exports (₹${pack.amountInr})`
                  : `Upgrade to Pro — ₹${pack.amountInr}`}
              </button>
              <p className="text-center text-[10px] text-slate-400 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Secured by Razorpay &bull; Instant activation
              </p>
            </div>
          </div>
        </section>

        {/* PAYMENT HISTORY (ONLY WHEN SIGNED IN AND HAS ORDERS) */}
        {user && payments.length > 0 && (
          <section className="max-w-4xl mx-auto space-y-3">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-purple-600" />
              Your Recent Purchases
            </h2>
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Credits</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.map((pay) => (
                      <tr key={pay.id}>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          {formatDate(pay.paid_at || pay.created_at)}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                          {pay.razorpay_order_id}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">
                          ₹{Math.round(pay.amount_paise / 100)}
                        </td>
                        <td className="py-3 px-4 font-bold text-emerald-700 whitespace-nowrap">
                          {typeof pay.clean_credits_added === "number"
                            ? `+${pay.clean_credits_added} Clean / ${pay.watermarked_credits_reset ?? 3} WM`
                            : `+${pay.credits_added}`}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                              pay.status === "paid"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : pay.status === "failed"
                                  ? "bg-red-50 text-red-700 border border-red-200"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {pay.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
