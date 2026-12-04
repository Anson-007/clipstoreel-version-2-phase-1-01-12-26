"use client";

import React from "react";
import { Crown, Sparkles, X, ArrowRight, Info } from "lucide-react";

interface WatermarkNoticeModalProps {
  isOpen: boolean;
  onContinueWithWatermark: () => void;
  onUpgrade: () => void;
  planTier: string;
  watermarkedCredits: number;
}

export const WatermarkNoticeModal: React.FC<WatermarkNoticeModalProps> = ({
  isOpen,
  onContinueWithWatermark,
  onUpgrade,
  planTier,
  watermarkedCredits,
}) => {
  if (!isOpen) return null;

  const isPaidTier = planTier !== "basic";
  const remainingLabel = `${watermarkedCredits} watermarked ${
    watermarkedCredits === 1 ? "export" : "exports"
  } left`;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 text-white">
          <button
            type="button"
            onClick={onContinueWithWatermark}
            aria-label="Close watermark notice"
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/20 border border-white/25 text-white text-[10px] font-black uppercase tracking-wider mb-3">
            <Info className="w-3 h-3" />
            Credit Notice &bull; {remainingLabel}
          </div>

          <h2 className="text-xl font-black tracking-tight leading-snug">
            {isPaidTier
              ? "Your 10 Clean Pro Exports Are Used"
              : "Your 2 Free Clean Exports Are Used"}
          </h2>
          <p className="mt-1.5 text-xs text-white/90 leading-relaxed">
            {isPaidTier
              ? "You've completed your 10 watermark-free Pro exports. This reel will export with a subtle Clips to Reel watermark."
              : "You've completed your 2 free watermark-free exports. This reel will export with a subtle Clips to Reel watermark."}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-amber-950">
              <span>Remaining Balance</span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-amber-200 text-[11px] font-black text-amber-800">
                0 Clean &bull; {watermarkedCredits} Watermarked
              </span>
            </div>
            <p className="text-[11px] text-amber-900/80 leading-relaxed">
              The live preview now matches your final video. Upgrade anytime to
              add <strong>+10 watermark-free exports</strong> without losing the
              media you just uploaded.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onUpgrade}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-500 text-white text-xs font-black shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Crown className="w-4 h-4" />
              {isPaidTier
                ? "Top Up +10 Clean Exports (₹500)"
                : "Remove Watermark — Go Pro (₹500)"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onContinueWithWatermark}
              className="w-full py-3 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Continue with Watermark ({remainingLabel})
            </button>
          </div>

          <p className="text-center text-[10px] text-slate-400 flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-purple-500" />
            Your uploaded photos stay saved in the editor if you upgrade now.
          </p>
        </div>
      </div>
    </div>
  );
};
