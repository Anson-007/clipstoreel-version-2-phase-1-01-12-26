"use client";

import React, { useState, useRef } from "react";
import {
  Plus,
  GripVertical,
  RotateCcw,
  RefreshCw,
  Crop,
  Film,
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

      <div className="grid grid-cols-3 lg:grid-cols-4 gap-2">
        {slots.map((slot, idx) => {
          const isDragging = dragIndex === idx;
          const isDropTarget =
            dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;
          const label = slotLabels?.[idx] || `${idx + 1}`;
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
              className={`group relative aspect-[9/14] rounded-xl overflow-hidden border transition-all duration-150 select-none ${
                isDragging
                  ? "opacity-40 scale-95 border-amber-400"
                  : isDropTarget
                    ? "ring-2 ring-amber-500 border-amber-500 scale-[1.02] shadow-lg"
                    : slot.isUserUploaded
                      ? "border-emerald-300/80 bg-slate-100 shadow-sm cursor-grab active:cursor-grabbing"
                      : "border-slate-200 bg-slate-100 shadow-sm cursor-pointer hover:border-amber-400"
              }`}
            >
              {isVid ? (
                <video
                  src={cleanUrl}
                  muted
                  loop
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={cleanUrl}
                  alt={`Slot ${idx + 1}`}
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              )}

              {!slot.isUserUploaded && (
                <button
                  type="button"
                  onClick={() => triggerSlotUpload(idx)}
                  className="absolute inset-0 bg-white/65 backdrop-blur-[2px] hover:bg-white/50 transition-colors flex flex-col items-center justify-center gap-1 p-2 cursor-pointer z-10"
                >
                  <div className="w-8 h-8 rounded-full bg-white/95 border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 group-hover:scale-110 group-hover:border-amber-400 group-hover:text-amber-600 transition-transform">
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                  </div>
                  <span className="text-[9px] font-extrabold text-slate-700 tracking-tight">
                    {addLabel}
                  </span>
                </button>
              )}

              <span className="absolute top-1 left-1 max-w-[75%] truncate px-1.5 py-0.5 rounded text-[8px] font-bold text-white bg-black/65 backdrop-blur z-20 pointer-events-none flex items-center gap-1">
                {isVid && (
                  <Film className="w-2.5 h-2.5 text-amber-300 flex-shrink-0" />
                )}
                <span className="truncate">{label}</span>
              </span>

              {slot.isUserUploaded && (
                <div
                  title="Drag to reorder"
                  className="absolute top-1 right-1 p-0.5 rounded bg-black/55 text-white/90 backdrop-blur z-20 pointer-events-none"
                >
                  <GripVertical className="w-3 h-3" />
                </div>
              )}

              {slot.isUserUploaded && (
                <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/85 via-black/50 to-transparent flex items-center justify-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity z-20">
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
                      title="Crop & Zoom"
                      className="p-1.5 rounded-lg bg-white/20 hover:bg-amber-500/80 text-white backdrop-blur transition-colors cursor-pointer"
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
                    className="p-1.5 rounded-lg bg-white/20 hover:bg-red-500/80 text-white backdrop-blur transition-colors cursor-pointer"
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
    </>
  );
};
