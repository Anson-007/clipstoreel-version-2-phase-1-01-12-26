"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Crown,
  Sparkles,
  Check,
  X,
  ArrowRight,
  FolderOpen,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function fireProConfetti(): void {
  if (typeof window === "undefined") return;

  const palette = ["#fbbf24", "#f59e0b", "#7c3aed", "#ec4899", "#10b981"];

  // Center celebratory burst
  confetti({
    particleCount: 80,
    spread: 78,
    origin: { x: 0.5, y: 0.55 },
    colors: palette,
    zIndex: 200,
  });

  // Left & right side cannons
  window.setTimeout(() => {
    confetti({
      particleCount: 45,
      angle: 60,
      spread: 58,
      origin: { x: 0.05, y: 0.7 },
      colors: palette,
      zIndex: 200,
    });
    confetti({
      particleCount: 45,
      angle: 120,
      spread: 58,
      origin: { x: 0.95, y: 0.7 },
      colors: palette,
      zIndex: 200,
    });
  }, 240);
}

interface ProWelcomeCelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  cleanCredits: number;
  watermarkedCredits: number;
}

export const ProWelcomeCelebrationModal: React.FC<
  ProWelcomeCelebrationModalProps
> = ({ isOpen, onClose, cleanCredits, watermarkedCredits }) => {
  useEffect(() => {
    if (!isOpen) return;
    fireProConfetti();
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 14 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-white border border-amber-200/90 shadow-2xl overflow-hidden"
          >
            {/* Dark Obsidian & Gold Header */}
            <div className="relative bg-gradient-to-br from-[#0B0F1A] via-[#1B1630] to-[#0B0F1A] px-6 pt-7 pb-6 text-center text-white overflow-hidden">
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-amber-400/25 rounded-full blur-[80px] pointer-events-none" />
              <div className="absolute -bottom-16 -right-12 w-44 h-44 bg-purple-500/25 rounded-full blur-[65px] pointer-events-none" />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Pro welcome modal"
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <motion.div
                initial={{ scale: 0.6, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 360,
                  damping: 18,
                  delay: 0.08,
                }}
                className="mx-auto mb-3.5 h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/30 border border-amber-200"
              >
                <Crown className="w-8 h-8 fill-slate-950" />
              </motion.div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-black uppercase tracking-wider mb-2.5">
                <Sparkles className="w-3 h-3" />
                Pro Workspace Unlocked
              </div>

              <h2 className="text-2xl font-black tracking-tight text-white">
                Welcome to Clips to Reel Pro!
              </h2>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
                Your payment is verified and your Pro workspace is active right
                now.
              </p>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              {/* Live Split Balance Strip */}
              <div className="rounded-2xl bg-gradient-to-r from-amber-50/90 via-white to-emerald-50/90 border border-amber-200/80 px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  Active Balance
                </span>
                <div className="flex items-center gap-2 text-xs font-black">
                  <span className="text-emerald-700">
                    {cleanCredits} Clean (No WM)
                  </span>
                  <span className="text-slate-300">&bull;</span>
                  <span className="text-amber-700">
                    {watermarkedCredits} Bonus WM
                  </span>
                </div>
              </div>

              {/* Unlocked Perks */}
              <ul className="space-y-2.5 text-xs text-slate-700">
                {[
                  "Watermark-free 1080p, 2K & 4K in-browser GPU exports",
                  "Full export access across every Pro template & viral drop",
                  "2 private Cloud Draft slots to save & resume anytime",
                ].map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5">
                    <span className="mt-0.5 h-4 w-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    <span className="font-semibold leading-snug">{perk}</span>
                  </li>
                ))}
              </ul>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <Link
                  href="/trends"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:from-amber-300 hover:to-rose-500 text-white text-xs font-black shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-1.5"
                >
                  Explore Pro Templates
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/drafts"
                  onClick={onClose}
                  className="py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-amber-600" />
                  My Drafts
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

function HomeProUpgradeDetectorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, refreshProfile } = useAuth();

  const [open, setOpen] = useState(false);
  const [credits, setCredits] = useState<{ clean: number; wm: number }>({
    clean: 10,
    wm: 3,
  });
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    if (searchParams.get("upgraded") !== "pro") return;

    handledRef.current = true;
    const paramClean = Number(searchParams.get("clean"));
    const paramWm = Number(searchParams.get("wm"));

    setCredits({
      clean: Number.isFinite(paramClean) && paramClean >= 0 ? paramClean : 10,
      wm: Number.isFinite(paramWm) && paramWm >= 0 ? paramWm : 3,
    });
    setOpen(true);

    void refreshProfile();
    router.replace("/", { scroll: false });
  }, [searchParams, refreshProfile, router]);

  const effectiveClean =
    typeof profile?.clean_credits === "number"
      ? Math.max(0, profile.clean_credits)
      : credits.clean;
  const effectiveWm =
    typeof profile?.watermarked_credits === "number"
      ? Math.max(0, profile.watermarked_credits)
      : credits.wm;

  return (
    <ProWelcomeCelebrationModal
      isOpen={open}
      onClose={() => setOpen(false)}
      cleanCredits={effectiveClean}
      watermarkedCredits={effectiveWm}
    />
  );
}

export const HomeProUpgradeDetector: React.FC = () => (
  <Suspense fallback={null}>
    <HomeProUpgradeDetectorInner />
  </Suspense>
);
