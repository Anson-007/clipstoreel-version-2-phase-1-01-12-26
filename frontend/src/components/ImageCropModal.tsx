"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  Move,
  AlertTriangle,
} from "lucide-react";

interface ImageCropModalProps {
  isOpen: boolean;
  imageSrc: string | null;
  slotNumber?: number;
  isLandscapeAutoPrompt?: boolean;
  queueRemaining?: number;
  onClose: () => void;
  onApply: (croppedUrl: string) => void;
}

const VIEWPORT_W = 270;
const VIEWPORT_H = 480; // Exact 9:16 ratio
const EXPORT_W = 1080;
const EXPORT_H = 1920;

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  imageSrc,
  slotNumber,
  isLandscapeAutoPrompt = false,
  queueRemaining = 0,
  onClose,
  onApply,
}) => {
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Reset state whenever a new image is opened
  useEffect(() => {
    if (!isOpen || !imageSrc) return;
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setImgSize(null);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc]);

  // Base "cover" dimensions inside the 270x480 viewport at zoom = 1
  const getBaseDims = useCallback(() => {
    if (!imgSize) return { baseW: VIEWPORT_W, baseH: VIEWPORT_H };
    const imgAspect = imgSize.w / imgSize.h;
    const viewAspect = VIEWPORT_W / VIEWPORT_H;
    if (imgAspect > viewAspect) {
      // Wider than 9:16 -> match height, overflow width
      const baseH = VIEWPORT_H;
      const baseW = baseH * imgAspect;
      return { baseW, baseH };
    } else {
      // Taller than 9:16 -> match width, overflow height
      const baseW = VIEWPORT_W;
      const baseH = baseW / imgAspect;
      return { baseW, baseH };
    }
  }, [imgSize]);

  // Clamp pan offset so the image always covers the entire 9:16 frame (no black bars)
  const clampOffset = useCallback(
    (x: number, y: number, currentZoom: number) => {
      const { baseW, baseH } = getBaseDims();
      const dispW = baseW * currentZoom;
      const dispH = baseH * currentZoom;
      const maxX = Math.max(0, (dispW - VIEWPORT_W) / 2);
      const maxY = Math.max(0, (dispH - VIEWPORT_H) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    [getBaseDims],
  );

  const handleZoomChange = (nextZoom: number) => {
    const clampedZoom = Math.max(1, Math.min(3, nextZoom));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(
      clampOffset(
        dragStartRef.current.origX + dx,
        dragStartRef.current.origY + dy,
        zoom,
      ),
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleApplyCrop = async () => {
    if (!imgRef.current || !imgSize) return;
    setIsProcessing(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = EXPORT_W;
      canvas.height = EXPORT_H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { baseW, baseH } = getBaseDims();
      const dispW = baseW * zoom;
      const dispH = baseH * zoom;

      // Map viewport coordinates to high-res 1080x1920 canvas
      const scaleToExport = EXPORT_W / VIEWPORT_W;
      const drawW = dispW * scaleToExport;
      const drawH = dispH * scaleToExport;
      const drawX = (EXPORT_W - drawW) / 2 + offset.x * scaleToExport;
      const drawY = (EXPORT_H - drawH) / 2 + offset.y * scaleToExport;

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, EXPORT_W, EXPORT_H);
      ctx.drawImage(imgRef.current, drawX, drawY, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92),
      );

      if (blob) {
        const croppedUrl = URL.createObjectURL(blob);
        onApply(croppedUrl);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen || !imageSrc) return null;

  const { baseW, baseH } = getBaseDims();

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 flex flex-col gap-4 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
              Crop &amp; Frame (9:16)
              {slotNumber !== undefined && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                  Slot {slotNumber}
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <Move className="w-3 h-3" /> Drag photo to pan, slide to zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Landscape Auto-Fit Notice */}
        {isLandscapeAutoPrompt && (
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span>
              <strong className="font-bold">Wide photo detected.</strong> Drag
              left or right to keep your subject centered in the 9:16 frame.
            </span>
          </div>
        )}

        {/* 9:16 Interactive Crop Viewport */}
        <div className="flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: VIEWPORT_W, height: VIEWPORT_H }}
            className="relative rounded-2xl overflow-hidden bg-slate-950 shadow-inner ring-2 ring-amber-500/70 touch-none select-none cursor-grab active:cursor-grabbing"
          >
            {imgSize && (
              <img
                src={imageSrc}
                alt="Crop preview"
                draggable={false}
                style={{
                  width: baseW * zoom,
                  height: baseH * zoom,
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                  left: "50%",
                  top: "50%",
                  position: "absolute",
                  maxWidth: "none",
                  userSelect: "none",
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Rule-of-thirds guide grid */}
            <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-white/15" />
              ))}
            </div>
          </div>
        </div>

        {/* Zoom Slider */}
        <div className="flex items-center gap-2.5 px-1">
          <button
            type="button"
            onClick={() => handleZoomChange(zoom - 0.15)}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min="1"
            max="3"
            step="0.05"
            value={zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            className="flex-1 accent-amber-600 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => handleZoomChange(zoom + 0.15)}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono font-bold text-slate-500 w-9 text-right">
            {zoom.toFixed(1)}x
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            disabled={isProcessing || !imgSize}
            onClick={handleApplyCrop}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-red-500 hover:from-amber-400 hover:to-red-400 text-white text-xs font-bold shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {isProcessing
              ? "Saving..."
              : queueRemaining > 0
                ? `Apply & Next (${queueRemaining} left)`
                : "Apply Crop"}
          </button>
        </div>
      </div>
    </div>
  );
};
