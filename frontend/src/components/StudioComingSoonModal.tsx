"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  Wand2,
  Layers,
  CheckCircle2,
  X,
  ArrowRight,
  Loader2,
} from "lucide-react";

interface StudioComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueToStudio: () => void;
  isNavigating?: boolean;
}

export const StudioComingSoonModal: React.FC<StudioComingSoonModalProps> = ({
  isOpen,
  onClose,
  onContinueToStudio,
  isNavigating = false,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => {
            if (!isNavigating) onClose();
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
            {/* Header */}
            <div className="relative bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 p-6 text-white overflow-hidden">
              <div className="absolute -top-16 -right-16 w-48 h-48 bg-purple-500/25 rounded-full blur-[70px] pointer-events-none" />

              <button
                type="button"
                disabled={isNavigating}
                onClick={onClose}
                aria-label="Close studio preview notice"
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-400/20 border border-purple-300/30 text-purple-200 text-[10px] font-black uppercase tracking-wider mb-3">
                <Sparkles className="w-3 h-3" />
                Custom Studio &bull; Beta Preview
              </div>

              <h2 className="text-xl font-black tracking-tight leading-snug">
                More Effects &amp; Transitions Coming Soon
              </h2>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                Custom Studio is live and{" "}
                <strong className="text-white">100% watermark-free</strong>{" "}
                today. We&apos;re actively building big upgrades for it in
                upcoming releases.
              </p>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <ul className="space-y-2.5 text-xs text-slate-700">
                {[
                  {
                    icon: Wand2,
                    text: "New cinematic effects, color grades & speed-ramp presets",
                  },
                  {
                    icon: Layers,
                    text: "More spatial transitions, kinetic text & multi-track controls",
                  },
                  {
                    icon: CheckCircle2,
                    text: "Unlimited free, watermark-free exports while we build",
                  },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-2.5">
                    <span className="mt-0.5 h-5 w-5 rounded-lg bg-purple-50 border border-purple-200/80 text-purple-600 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-3 h-3" />
                    </span>
                    <span className="font-medium leading-snug pt-0.5">
                      {text}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isNavigating}
                  onClick={onClose}
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isNavigating}
                  onClick={onContinueToStudio}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-purple-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {isNavigating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Opening Studio...
                    </>
                  ) : (
                    <>
                      Open Custom Studio
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
