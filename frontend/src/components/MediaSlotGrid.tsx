"use client";

import React, { useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  GripVertical,
  RotateCcw,
  RefreshCw,
  Crop,
  Film,
  ChevronLeft,
  ChevronRight,
  Pencil,
  X,
  Check,
} from "lucide-react";
import { AddOutroGridCard } from "./EditorMediaAddons";

export interface SlotMediaItem {
  url: string;
  originalUrl?: string;
  defaultUrl: string;
  isUserUploaded: boolean;
  storagePath?: string;
}

export function isVideoUrl(url: string): boolean {
  if (!url) return false;
  if (url.endsWith("#video")) return true;
  const clean = url
    .replace(/#(video|image)$/, "")
    .split("?")[0]
    .toLowerCase();
  return /\.(mp4|webm|mov|m4v)$/.test(clean);
}

/**
 * Isolates grid thumbnail <video> cache entries from Remotion's byte-range worker
 * so Chrome never throws net::ERR_CACHE_OPERATION_NOT_SUPPORTED.
 */
function getIsolatedVideoThumbUrl(cleanUrl: string): string {
  if (
    !cleanUrl ||
    cleanUrl.startsWith("blob:") ||
    cleanUrl.startsWith("data:")
  ) {
    return cleanUrl;
  }
  const sep = cleanUrl.includes("?") ? "&" : "?";
  return `${cleanUrl}${sep}thumb=1`;
}

export function createInitialSlots(
  defaultMedia: string[],
  maxSlots: number,
): SlotMediaItem[] {
  const safeDefaults = defaultMedia.length > 0 ? defaultMedia : ["/w1.jpg"];
  return Array.from({ length: maxSlots }, (_, i) => {
    const defUrl = safeDefaults[i % safeDefaults.length];
    return {
      url: defUrl,
      defaultUrl: defUrl,
      isUserUploaded: false,
    };
  });
}

export function resolveSlotUrls(
  slots: SlotMediaItem[],
  repeatUserPhotos: boolean = false,
): string[] {
  if (!repeatUserPhotos) {
    return slots.map((s) => s.url);
  }
  const uploaded = slots.filter((s) => s.isUserUploaded).map((s) => s.url);
  if (uploaded.length === 0) {
    return slots.map((s) => s.url);
  }
  let repeatIdx = 0;
  return slots.map((s) => {
    if (s.isUserUploaded) return s.url;
    const picked = uploaded[repeatIdx % uploaded.length];
    repeatIdx++;
    return picked;
  });
}

interface MediaSlotGridProps {
  slots: SlotMediaItem[];
  slotLabels?: string[];
  accept?: string;
  addLabel?: string;
  onRequireAuth?: () => boolean;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onReplaceSlot: (startIndex: number, files: File[]) => void;
  onResetSlot: (index: number) => void;
  onCropSlot?: (index: number) => void;
  isOutroEnabled: boolean;
  outroLogoUrl?: string | null;
  onOpenOutroTab: () => void;
}

export const MediaSlotGrid: React.FC<MediaSlotGridProps> = ({
  slots,
  slotLabels,
  accept = "image/*",
  addLabel = "Add Photo",
  onRequireAuth,
  onReorder,
  onReplaceSlot,
  onResetSlot,
  onCropSlot,
  isOutroEnabled,
  outroLogoUrl,
  onOpenOutroTab,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [activeReplaceIndex, setActiveReplaceIndex] = useState<number | null>(
    null,
  );
  const [mobileSheetIndex, setMobileSheetIndex] = useState<number | null>(null);
  const slotFileInputRef = useRef<HTMLInputElement>(null);

  const triggerSlotUpload = (index: number) => {
    if (onRequireAuth && !onRequireAuth()) return;
    setActiveReplaceIndex(index);
    if (slotFileInputRef.current) {
      slotFileInputRef.current.value = "";
      slotFileInputRef.current.click();
    }
  };

  const handleSlotFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0 && activeReplaceIndex !== null) {
      onReplaceSlot(activeReplaceIndex, files);
    }
    setActiveReplaceIndex(null);
    if (slotFileInputRef.current) slotFileInputRef.current.value = "";
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    setDragIndex(idx);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(idx));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== idx) {
      setDragOverIndex(idx);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, toIdx: number) => {
    e.preventDefault();
    const fromIdx =
      dragIndex !== null
        ? dragIndex
        : Number(e.dataTransfer.getData("text/plain"));
    if (!Number.isNaN(fromIdx) && fromIdx !== toIdx) {
      onReorder(fromIdx, toIdx);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const activeMobileSlot =
    mobileSheetIndex !== null ? (slots[mobileSheetIndex] ?? null) : null;
  const activeMobileIsVid = activeMobileSlot
    ? isVideoUrl(activeMobileSlot.url)
    : false;
  const activeMobileCleanUrl = activeMobileSlot
    ? activeMobileSlot.url.replace(/#(video|image)$/, "")
    : "";

  const handleMobileMove = (delta: -1 | 1) => {
    if (mobileSheetIndex === null) return;
    const nextIdx = mobileSheetIndex + delta;
    if (nextIdx < 0 || nextIdx >= slots.length) return;
    onReorder(mobileSheetIndex, nextIdx);
    setMobileSheetIndex(nextIdx);
  };

  const compactAddText = addLabel.toLowerCase().includes("clip")
    ? "Clip"
    : "Add";

  return (
    <>
      <input
        type="file"
        ref={slotFileInputRef}
        onChange={handleSlotFileChange}
        multiple
        accept={accept}
        className="hidden"
      />

      {/* Compact 4-column grid on mobile, 5 on tablet, 4 in desktop sidebar */}
      <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-1.5 sm:gap-2">
        {slots.map((slot, idx) => {
          const isDragging = dragIndex === idx;
          const isDropTarget =
            dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;
          const fullLabel = slotLabels?.[idx] || `${idx + 1}`;
          const isVid = isVideoUrl(slot.url);
          const cleanUrl = slot.url.replace(/#(video|image)$/, "");

          return (
            <div
              key={idx}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDragLeave={() => {
                if (dragOverIndex === idx) setDragOverIndex(null);
              }}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              onClick={() => {
                if (!slot.isUserUploaded) return;
                if (typeof window !== "undefined" && window.innerWidth < 1024) {
                  setMobileSheetIndex(idx);
                }
              }}
              className={`group relative aspect-[3/4] lg:aspect-[9/14] rounded-xl overflow-hidden border transition-all duration-150 select-none ${
                isDragging
                  ? "opacity-40 scale-95 border-purple-400"
                  : isDropTarget
                    ? "ring-2 ring-purple-500 border-purple-500 scale-[1.02] shadow-lg"
                    : slot.isUserUploaded
                      ? "border-purple-400/90 bg-slate-100 shadow-xs cursor-pointer lg:cursor-grab lg:active:cursor-grabbing active:scale-[0.97]"
                      : "border-slate-200/90 bg-slate-100 shadow-xs cursor-pointer hover:border-purple-400 active:scale-[0.97]"
              }`}
            >
              {isVid ? (
                <video
                  src={getIsolatedVideoThumbUrl(cleanUrl)}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover pointer-events-none"
                />
              ) : (
                <img
                  src={cleanUrl}
                  alt={`Slot ${idx + 1}`}
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Empty Slot Compact Tap Overlay */}
              {!slot.isUserUploaded && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerSlotUpload(idx);
                  }}
                  className="absolute inset-0 bg-white/65 backdrop-blur-[1.5px] hover:bg-white/50 transition-colors flex flex-col items-center justify-center gap-1 p-1 cursor-pointer z-10"
                >
                  <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-full bg-white/95 border border-slate-200 shadow-xs flex items-center justify-center text-slate-700 group-hover:scale-110 group-hover:border-purple-400 group-hover:text-purple-600 transition-transform">
                    <Plus className="w-3.5 h-3.5 lg:w-4 lg:h-4 stroke-[2.5]" />
                  </div>
                  <span className="lg:hidden text-[9px] font-extrabold text-slate-700 tracking-tight">
                    {compactAddText}
                  </span>
                  <span className="hidden lg:inline text-[9px] font-extrabold text-slate-700 tracking-tight">
                    {addLabel}
                  </span>
                </button>
              )}

              {/* Top-Left Slot Badge (Compact number on mobile, full label on desktop) */}
              <span className="absolute top-1 left-1 max-w-[74%] truncate px-1.5 py-0.5 rounded-md text-[8px] font-bold text-white bg-slate-950/75 backdrop-blur z-20 pointer-events-none flex items-center gap-0.5">
                {isVid && (
                  <Film className="w-2.5 h-2.5 text-purple-300 flex-shrink-0" />
                )}
                <span className="lg:hidden">{idx + 1}</span>
                <span className="hidden lg:inline truncate">{fullLabel}</span>
              </span>

              {/* Top-Right Status / Drag Handle */}
              {slot.isUserUploaded && (
                <>
                  <span className="lg:hidden absolute top-1 right-1 h-4 w-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow z-20 pointer-events-none">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <div
                    title="Drag to reorder"
                    className="hidden lg:block absolute top-1.5 right-1.5 p-0.5 rounded bg-black/55 text-white/90 backdrop-blur z-20 pointer-events-none"
                  >
                    <GripVertical className="w-3 h-3" />
                  </div>
                </>
              )}

              {/* Mobile Direct Visible Edit & Crop Bar on Uploaded Slots */}
              {slot.isUserUploaded && (
                <div className="lg:hidden absolute inset-x-0 bottom-0 p-1 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent flex items-center justify-center gap-1 z-20">
                  {onCropSlot && !isVid && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCropSlot(idx);
                      }}
                      aria-label={`Crop slot ${idx + 1}`}
                      className="p-1.5 rounded-lg bg-purple-600/95 active:bg-purple-500 text-white shadow-xs cursor-pointer"
                    >
                      <Crop className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileSheetIndex(idx);
                    }}
                    aria-label={`Edit slot ${idx + 1}`}
                    className="flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-white/95 active:bg-white text-slate-900 text-[9px] font-black shadow-xs cursor-pointer"
                  >
                    <Pencil className="w-2.5 h-2.5 text-purple-600" />
                    Edit
                  </button>
                </div>
              )}

              {/* Desktop Action Bar (Visible subtly, stronger on hover) */}
              {slot.isUserUploaded && (
                <div className="hidden lg:flex absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/85 via-black/50 to-transparent items-center justify-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity z-20">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerSlotUpload(idx);
                    }}
                    title="Replace media"
                    className="p-1.5 rounded-lg bg-white/20 hover:bg-white/35 text-white backdrop-blur transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </button>

                  {onCropSlot && !isVid && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCropSlot(idx);
                      }}
                      title="Crop & Frame (9:16)"
                      className="p-1.5 rounded-lg bg-purple-600/90 hover:bg-purple-500 text-white backdrop-blur transition-colors cursor-pointer"
                    >
                      <Crop className="w-3 h-3" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onResetSlot(idx);
                    }}
                    title="Reset to default"
                    className="p-1.5 rounded-lg bg-white/20 hover:bg-red-500/85 text-white backdrop-blur transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        <AddOutroGridCard
          isOutroEnabled={isOutroEnabled}
          logoUrl={outroLogoUrl}
          onOpenOutroTab={onOpenOutroTab}
        />
      </div>

      {/* MOBILE TOUCH SLOT ACTION SHEET */}
      <AnimatePresence>
        {mobileSheetIndex !== null && activeMobileSlot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMobileSheetIndex(null)}
            className="lg:hidden fixed inset-0 z-[95] bg-slate-950/65 backdrop-blur-xs flex items-end justify-center"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-t-3xl bg-white border-t border-slate-200 shadow-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4"
            >
              <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto -mt-1" />

              {/* Slot Header Preview */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 flex-shrink-0">
                    {activeMobileIsVid ? (
                      <video
                        src={getIsolatedVideoThumbUrl(activeMobileCleanUrl)}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={activeMobileCleanUrl}
                        alt={`Slot ${mobileSheetIndex + 1}`}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-[10px] font-black uppercase">
                      Slot {mobileSheetIndex + 1} of {slots.length}
                    </span>
                    <p className="text-sm font-black text-slate-900 truncate mt-1">
                      {slotLabels?.[mobileSheetIndex] ||
                        `Media Slot #${mobileSheetIndex + 1}`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileSheetIndex(null)}
                  aria-label="Close slot actions"
                  className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Touch Reorder Controls */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Reorder Position
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={mobileSheetIndex === 0}
                    onClick={() => handleMobileMove(-1)}
                    className="py-3 px-3 rounded-xl border border-slate-200 bg-slate-50 active:bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Move Earlier
                  </button>
                  <button
                    type="button"
                    disabled={mobileSheetIndex === slots.length - 1}
                    onClick={() => handleMobileMove(1)}
                    className="py-3 px-3 rounded-xl border border-slate-200 bg-slate-50 active:bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-35 cursor-pointer"
                  >
                    Move Later
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Primary Media Actions */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const targetIdx = mobileSheetIndex;
                    setMobileSheetIndex(null);
                    triggerSlotUpload(targetIdx);
                  }}
                  className="py-3 px-3.5 rounded-xl bg-slate-900 active:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Replace
                </button>

                {onCropSlot && !activeMobileIsVid ? (
                  <button
                    type="button"
                    onClick={() => {
                      const targetIdx = mobileSheetIndex;
                      setMobileSheetIndex(null);
                      onCropSlot(targetIdx);
                    }}
                    className="py-3 px-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 active:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    Crop &amp; Zoom
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const targetIdx = mobileSheetIndex;
                      setMobileSheetIndex(null);
                      onResetSlot(targetIdx);
                    }}
                    className="py-3 px-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Sample
                  </button>
                )}
              </div>

              {onCropSlot && !activeMobileIsVid && (
                <button
                  type="button"
                  onClick={() => {
                    const targetIdx = mobileSheetIndex;
                    setMobileSheetIndex(null);
                    onResetSlot(targetIdx);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-red-50/80 border border-red-200/80 text-red-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Slot to Template Sample
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
