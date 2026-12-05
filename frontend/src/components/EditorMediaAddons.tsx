"use client";

import React from "react";
import { Sparkles, Plus, CheckCircle2, Camera, Film } from "lucide-react";

interface SlotCounterPillProps {
  currentCount: number;
  maxSlots: number;
  mediaType?: "photos" | "videos" | "mixed";
}

export const SlotCounterPill: React.FC<SlotCounterPillProps> = ({
  currentCount,
  maxSlots,
  mediaType = "photos",
}) => {
  const isFull = currentCount >= maxSlots;
  const label =
    mediaType === "videos"
      ? "Clips"
      : mediaType === "mixed"
        ? "Items"
        : "Photos";

  return (
    <div
      className={`flex-shrink-0 inline-flex items-center gap-1.5 rounded-full border py-1 px-2.5 sm:py-1.5 sm:px-3 text-[11px] font-bold whitespace-nowrap transition-colors ${
        isFull
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-purple-200/80 bg-purple-50/70 text-purple-800"
      }`}
    >
      {mediaType === "videos" ? (
        <Film className="w-3.5 h-3.5 text-purple-600" />
      ) : (
        <Camera className="w-3.5 h-3.5 text-purple-600" />
      )}
      <span>
        {currentCount} / {maxSlots} {label}
      </span>
    </div>
  );
};

interface AddOutroGridCardProps {
  isOutroEnabled: boolean;
  logoUrl?: string | null;
  onOpenOutroTab: () => void;
}

export const AddOutroGridCard: React.FC<AddOutroGridCardProps> = ({
  isOutroEnabled,
  logoUrl,
  onOpenOutroTab,
}) => {
  return (
    <button
      type="button"
      onClick={onOpenOutroTab}
      className={`group relative aspect-[3/4] lg:aspect-[9/14] w-full rounded-xl overflow-hidden border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center p-1.5 lg:p-2 text-center cursor-pointer shadow-xs hover:shadow-md active:scale-[0.97] ${
        isOutroEnabled
          ? "border-emerald-400 bg-gradient-to-b from-emerald-50/90 via-white to-teal-50/80 hover:border-emerald-500"
          : "border-purple-300 bg-gradient-to-b from-purple-50/70 via-white to-indigo-50/60 hover:border-purple-500 hover:bg-purple-50/90"
      }`}
    >
      <span
        className={`absolute top-1 left-1 right-1 px-1 py-0.5 rounded text-[7.5px] lg:text-[8px] font-extrabold uppercase tracking-wider truncate ${
          isOutroEnabled
            ? "bg-emerald-600 text-white"
            : "bg-purple-600/90 text-white"
        }`}
      >
        {isOutroEnabled ? "Outro On" : "+5s Outro"}
      </span>

      {isOutroEnabled && logoUrl ? (
        <div className="w-8 h-8 lg:w-11 lg:h-11 rounded-lg lg:rounded-xl bg-white border border-emerald-200 p-1 shadow-xs mb-1 mt-3 flex items-center justify-center overflow-hidden">
          <img
            src={logoUrl}
            alt="Brand Logo"
            className="w-full h-full object-contain"
          />
        </div>
      ) : (
        <div
          className={`w-7 h-7 lg:w-10 lg:h-10 rounded-xl lg:rounded-2xl flex items-center justify-center mb-1 mt-3 shadow-xs transition-transform duration-200 group-hover:scale-110 ${
            isOutroEnabled
              ? "bg-emerald-500 text-white"
              : "bg-gradient-to-tr from-purple-600 via-violet-600 to-indigo-600 text-white"
          }`}
        >
          {isOutroEnabled ? (
            <CheckCircle2 className="w-3.5 h-3.5 lg:w-5 lg:h-5" />
          ) : (
            <Plus className="w-3.5 h-3.5 lg:w-5 lg:h-5 stroke-[2.5]" />
          )}
        </div>
      )}

      <span className="text-[9.5px] lg:text-[11px] font-black text-slate-900 leading-tight flex items-center justify-center gap-0.5">
        <Sparkles className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-purple-600 flex-shrink-0" />
        {isOutroEnabled ? "Outro" : "Add Outro"}
      </span>

      <span className="hidden lg:block text-[9px] font-medium text-slate-500 mt-0.5 leading-tight px-0.5 line-clamp-2">
        {isOutroEnabled ? "Tap to customize" : "Logo & social card"}
      </span>
    </button>
  );
};
