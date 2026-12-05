"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Crown,
  X,
  Check,
  Loader2,
  Sparkles,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  createProOrder,
  fetchBillingPlan,
  verifyProPayment,
  type ProPackInfo,
} from "../lib/backend/billing";
import { fireProConfetti } from "./ProWelcomeCelebrationModal";

export type UpgradeReason =
  | "pro_template"
  | "no_credits"
  | "pro_drafts"
  | "remove_watermark"
  | "upgrade";

interface UpgradeProModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: UpgradeReason;
  planId?: string;
  templateTitle?: string;
  /** Redirects to /?upgraded=pro with confetti after payment (use on /pricing; keep false inside editors so uploaded media isn't lost) */
  redirectToHomeOnSuccess?: boolean;
  onSuccess?: () => void;
}

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: string,
    cb: (res: { error?: { description?: string } }) => void,
  ) => void;
}

type RazorpayConstructor = new (
  options: Record<string, unknown>,
) => RazorpayInstance;

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  const win = window as unknown as { Razorpay?: RazorpayConstructor };
  if (win.Razorpay) return Promise.resolve(true);

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise<boolean>((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        razorpayScriptPromise = null;
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }
  return razorpayScriptPromise;
}

const DEFAULT_PACK: ProPackInfo = {
  id: "pro",
  name: "Pro Pack",
  amountPaise: 50000,
  amountInr: 500,
  currency: "INR",
  cleanCreditsAdded: 10,
  watermarkedCreditsReset: 3,
  creditsAdded: 13,
  draftSlots: 2,
  unlocksProTemplates: true,
};

export const UpgradeProModal: React.FC<UpgradeProModalProps> = ({
  isOpen,
  onClose,
  reason = "upgrade",
  planId = "pro",
  templateTitle,
  redirectToHomeOnSuccess = false,
  onSuccess,
}) => {
  const router = useRouter();
  const { user, profile, signInWithGoogle, refreshProfile } = useAuth();

  const [pack, setPack] = useState<ProPackInfo>(DEFAULT_PACK);
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBalance, setSuccessBalance] = useState<{
    clean: number;
    watermarked: number;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setSuccessBalance(null);

    let active = true;
    fetchBillingPlan()
      .then((res) => {
        if (!active) return;
        const matched =
          res.packs?.find((p) => p.id === planId) || res.pack || DEFAULT_PACK;
        setPack(matched);
        setRazorpayConfigured(Boolean(res.razorpayConfigured));
      })
      .catch(() => {
        if (active) setRazorpayConfigured(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, planId]);

  const isAlreadyPaid = Boolean(
    profile?.plan_tier && profile.plan_tier !== "basic",
  );
  const currentClean = Math.max(0, Number(profile?.clean_credits ?? 0));
  const currentWm = Math.max(0, Number(profile?.watermarked_credits ?? 0));

  const heading =
    reason === "pro_template"
      ? `Unlock ${templateTitle || "Pro Templates"}`
      : reason === "no_credits"
        ? "You're Out of Export Credits"
        : reason === "pro_drafts"
          ? "Unlock Pro Cloud Drafts"
          : reason === "remove_watermark"
            ? "Remove Watermark & Go Clean"
            : isAlreadyPaid
              ? `Top Up +${pack.cleanCreditsAdded} Clean Exports`
              : "Upgrade to Clips to Reel Pro";

  const subheading =
    reason === "pro_template"
      ? "Your photos and preview are saved right here. Upgrade to unlock all Pro templates with 10 watermark-free exports + 3 bonus watermarked exports."
      : reason === "no_credits"
        ? `Get +${pack.cleanCreditsAdded} watermark-free exports plus ${pack.watermarkedCreditsReset} bonus watermarked exports with a single one-time ₹${pack.amountInr} pack.`
        : reason === "pro_drafts"
          ? `Save up to ${pack.draftSlots} template projects to the cloud with all uploaded media, outro settings, and text edits so you can resume anytime.`
          : reason === "remove_watermark"
            ? `Add +${pack.cleanCreditsAdded} watermark-free HD/4K exports immediately — your uploaded media stays right here in the editor.`
            : `One-time ₹${pack.amountInr} pack — no recurring auto-debit. Unused clean exports always stack.`;

  const handleCheckout = async () => {
    setErrorMsg(null);

    if (!user) {
      await signInWithGoogle();
      return;
    }

    setBusy(true);
    try {
      const order = await createProOrder(pack.id || planId);
      const loaded = await loadRazorpayCheckoutScript();
      const win = window as unknown as { Razorpay?: RazorpayConstructor };

      if (!loaded || !win.Razorpay) {
        setErrorMsg(
          "Could not load Razorpay Checkout. Check your internet connection or disable ad-blockers.",
        );
        setBusy(false);
        return;
      }

      const rzp = new win.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "Clips to Reel",
        description: `${pack.name} (+${order.cleanCreditsAdded} Clean & ${order.watermarkedCreditsReset} Bonus WM Exports)`,
        prefill: {
          name: profile?.full_name || user.user_metadata?.full_name || "",
          email: profile?.email || user.email || "",
        },
        theme: { color: "#7c3aed" },
        modal: {
          ondismiss: () => {
            setBusy(false);
          },
        },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            const verified = await verifyProPayment({
              razorpay_order_id: order.orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refreshProfile();
            setBusy(false);

            if (redirectToHomeOnSuccess) {
              if (onSuccess) onSuccess();
              onClose();
              router.push(
                `/?upgraded=pro&clean=${verified.cleanCredits}&wm=${verified.watermarkedCredits}`,
              );
              return;
            }

            // In-editor upgrade: celebrate in-place with confetti so uploaded media is never lost
            setSuccessBalance({
              clean: verified.cleanCredits,
              watermarked: verified.watermarkedCredits,
            });
            fireProConfetti();
            if (onSuccess) {
              onSuccess();
            }
          } catch (verifyErr) {
            setErrorMsg(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed. Contact support with your payment ID.",
            );
            setBusy(false);
          }
        },
      });

      rzp.on("payment.failed", (failedRes) => {
        setErrorMsg(
          failedRes?.error?.description ||
            "Payment failed or was cancelled. You can retry safely.",
        );
        setBusy(false);
      });

      rzp.open();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to start Razorpay checkout.",
      );
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => {
            if (!busy) onClose();
          }}
          className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 340, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="relative bg-gradient-to-br from-slate-950 via-purple-950 to-indigo-950 p-6 text-white">
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                aria-label="Close upgrade modal"
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider mb-3">
                <Crown className="w-3 h-3 fill-amber-300" />
                {pack.name} &bull; One-Time ₹{pack.amountInr}
              </div>

              <h2 className="text-xl font-black tracking-tight leading-snug">
                {successBalance !== null
                  ? "You're Now a Pro Creator!"
                  : heading}
              </h2>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                {successBalance !== null
                  ? "Your watermark is removed and all Pro features are unlocked right here—your uploaded media is untouched."
                  : subheading}
              </p>
            </div>

            <div className="p-6 space-y-5">
              {successBalance !== null ? (
                <div className="text-center py-3 space-y-4">
                  <motion.div
                    initial={{ scale: 0.6, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 340, damping: 18 }}
                    className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 flex items-center justify-center text-slate-950 shadow-xl shadow-amber-500/25 border border-amber-200"
                  >
                    <Crown className="w-8 h-8 fill-slate-950" />
                  </motion.div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-slate-950">
                      {pack.name} Activated!
                    </h3>
                    <p className="text-xs text-slate-600">
                      Your balance is now{" "}
                      <strong className="text-emerald-700">
                        {successBalance.clean} watermark-free exports
                      </strong>{" "}
                      +{" "}
                      <strong className="text-amber-700">
                        {successBalance.watermarked} bonus watermarked exports
                      </strong>
                      .
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:from-amber-300 hover:to-rose-500 text-white text-xs font-black shadow-lg shadow-orange-500/20 cursor-pointer"
                  >
                    Continue Editing &amp; Export Clean
                  </button>
                </div>
              ) : (
                <>
                  {user && (
                    <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs">
                      <span className="font-semibold text-slate-500">
                        Current Balance
                      </span>
                      <span className="font-black text-slate-900">
                        {currentClean} Clean &bull; {currentWm} Watermarked
                      </span>
                    </div>
                  )}

                  <ul className="space-y-2.5 text-xs text-slate-700">
                    {[
                      `+${pack.cleanCreditsAdded} Watermark-Free Exports (stacks on any unused clean credits)`,
                      `+${pack.watermarkedCreditsReset} Bonus Watermarked Exports after clean credits run out`,
                      "Unlock exporting on every Pro template across all 10 categories",
                      `Save up to ${pack.draftSlots} private cloud drafts to resume editing anytime`,
                      "One-time payment via UPI, Cards, or NetBanking — no auto-renewal",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-0.5 h-4 w-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center flex-shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                        <span className="font-medium leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>

                  {razorpayConfigured === false && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] font-medium text-amber-900">
                      <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span>
                        Razorpay keys are not connected in{" "}
                        <code className="font-mono font-bold">
                          backend/.env
                        </code>{" "}
                        yet. Drop in your Test/Live keys to activate instant ₹
                        {pack.amountInr} checkout (or grant Pro from{" "}
                        <code className="font-mono font-bold">/admin</code> to
                        test now).
                      </span>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[11px] font-semibold text-red-700">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={busy || razorpayConfigured === false}
                      onClick={handleCheckout}
                      className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-500 text-white text-xs font-black shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {busy ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Opening Razorpay Checkout...
                        </>
                      ) : !user ? (
                        "Sign In with Google to Upgrade"
                      ) : (
                        <>
                          <Crown className="w-4 h-4" />
                          Pay ₹{pack.amountInr} &mdash; Get +
                          {pack.cleanCreditsAdded} Clean Exports
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      Secured by Razorpay &bull; Instant activation
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
