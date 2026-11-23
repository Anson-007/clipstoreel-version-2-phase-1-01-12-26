"use client";

import React, { useState, useEffect } from "react";
import {
  UploadCloud,
  GripVertical,
  Play,
  Download,
  X,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const TOUR_STORAGE_KEY = "reelstudio_editor_tour_seen_v1";

interface EditorOnboardingTourProps {
  mediaType?: "photos" | "videos" | "mixed";
  forceOpen?: boolean;
  onClose?: () => void;
}

export const EditorOnboardingTour: React.FC<EditorOnboardingTourProps> = ({
  mediaType = "photos",
  forceOpen = false,
  onClose,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [step, setStep] = useState(0);

  const mediaLabel =
    mediaType === "videos"
      ? "videos"
      : mediaType === "mixed"
        ? "photos & videos"
        : "photos";

  const steps = [
    {
      badge: "Step 1 of 4",
      title: `Add Your ${mediaType === "videos" ? "Videos" : "Media"}`,
      description: `Tap "Add ${mediaType === "videos" ? "Videos" : "Photos"}" or click any frosted "+" card to upload one or multiple ${mediaLabel} at once.`,
      icon: UploadCloud,
      accent: "from-amber-500 to-orange-500",
    },
    {
      badge: "Step 2 of 4",
      title: "Drag to Reorder & Crop",
      description:
        "Drag any uploaded card to change its beat order. Tap the Crop icon on any card to zoom or frame wide photos into 9:16.",
      icon: GripVertical,
      accent: "from-indigo-500 to-purple-500",
    },
    {
      badge: "Step 3 of 4",
      title: "Tap Preview Changes",
      description:
        'After arranging your slots, hit "Preview Changes" so the engine locks in your new order and plays your beat-synced reel.',
      icon: Play,
      accent: "from-emerald-500 to-teal-500",
    },
    {
      badge: "Step 4 of 4",
      title: "Customize Outro & Export",
      description:
        'Switch to "Brand Outro" to add your logo, pick 1080p / 2K / 4K at the top, and tap "Export MP4" to render right in your browser.',
      icon: Download,
      accent: "from-rose-500 to-red-500",
    },
  ];

  useEffect(() => {
    if (forceOpen) {
      setStep(0);
      setIsVisible(true);
      return;
    }
    try {
      const seen = localStorage.getItem(TOUR_STORAGE_KEY);
      if (!seen) {
        const timer = setTimeout(() => setIsVisible(true), 450);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors in private mode
    }
  }, [forceOpen]);

  const finishTour = () => {
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, "true");
    } catch {
      // Ignore
    }
    setIsVisible(false);
    onClose?.();
  };

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep((s) => s + 1);
    } else {
      finishTour();
    }
  };

  if (!isVisible) return null;

  const active = steps[step];
  const Icon = active.icon;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200">
        {/* Top Row: Badge + Skip */}
        <div className="flex items-center justify-between mb-4">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3 h-3" /> {active.badge}
          </span>
          <button
            type="button"
            onClick={finishTour}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-slate-700 px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Skip <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Animated Icon + Copy */}
        <div className="flex items-start gap-3.5 mb-5">
          <div
            className={`h-11 w-11 rounded-2xl bg-gradient-to-tr ${active.accent} text-white flex items-center justify-center shadow-md flex-shrink-0 animate-bounce`}
            style={{ animationDuration: "2.2s" }}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-black text-slate-900 tracking-tight leading-snug">
              {active.title}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {active.description}
            </p>
          </div>
        </div>

        {/* Step Dots + Next / Got It Button */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            {steps.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setStep(i)}
                aria-label={`Go to step ${i + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === step
                    ? "w-6 bg-amber-500"
                    : "w-1.5 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            {step < steps.length - 1 ? (
              <>
                Next <ChevronRight className="w-3.5 h-3.5" />
              </>
            ) : (
              "Got it, Let's Edit!"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
