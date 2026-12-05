"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  Move,
  AlertTriangle,
  SkipForward,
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

type PointerPoint = { x: number; y: number };

const EXPORT_W = 1080;
const EXPORT_H = 1920;

function computeResponsiveViewport(): { width: number; height: number } {
  if (typeof window === "undefined") {
    return { width: 252, height: 448 };
  }
  const availableH = Math.max(220, Math.min(448, window.innerHeight - 310));
  const availableW = Math.max(126, Math.min(252, window.innerWidth - 88));
  const widthFromH = Math.round((availableH * 9) / 16);
  const width = Math.min(availableW, widthFromH);
  const height = Math.round((width * 16) / 9);
  return { width, height };
}

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  imageSrc,
  slotNumber,
  isLandscapeAutoPrompt = false,
  queueRemaining = 0,
  onClose,
  onApply,
}) => {
  const [viewport, setViewport] = useState<{ width: number; height: number }>(
    () => computeResponsiveViewport(),
  );
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState(false);

  const pointersRef = useRef(new Map<number, PointerPoint>());
  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const updateSize = () => setViewport(computeResponsiveViewport());
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    if (!isOpen || !imageSrc) return;
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setImgSize(null);
    pointersRef.current.clear();
    pinchStartRef.current = null;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc]);

  const getBaseDims = useCallback(() => {
    if (!imgSize) return { baseW: viewport.width, baseH: viewport.height };
    const imgAspect = imgSize.w / imgSize.h;
    const viewAspect = viewport.width / viewport.height;
    if (imgAspect > viewAspect) {
      const baseH = viewport.height;
      const baseW = baseH * imgAspect;
      return { baseW, baseH };
    } else {
      const baseW = viewport.width;
      const baseH = baseW / imgAspect;
      return { baseW, baseH };
    }
  }, [imgSize, viewport.width, viewport.height]);

  const clampOffset = useCallback(
    (x: number, y: number, currentZoom: number) => {
      const { baseW, baseH } = getBaseDims();
      const dispW = baseW * currentZoom;
      const dispH = baseH * currentZoom;
      const maxX = Math.max(0, (dispW - viewport.width) / 2);
      const maxY = Math.max(0, (dispH - viewport.height) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    [getBaseDims, viewport.width, viewport.height],
  );

  const handleZoomChange = useCallback(
    (nextZoom: number) => {
      const clampedZoom = Math.max(1, Math.min(3, nextZoom));
      setZoom(clampedZoom);
      setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
    },
    [clampOffset],
  );

  const getPinchDistance = (): number => {
    const pts = Array.from(pointersRef.current.values());
    if (pts.length < 2) return 0;
    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;
    return Math.hypot(dx, dy);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        origX: offset.x,
        origY: offset.y,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      pinchStartRef.current = {
        dist: Math.max(1, getPinchDistance()),
        zoom,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const dist = getPinchDistance();
      const ratio = dist / pinchStartRef.current.dist;
      handleZoomChange(pinchStartRef.current.zoom * ratio);
      return;
    }

    if (pointersRef.current.size === 1) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setOffset(
        clampOffset(
          dragStartRef.current.origX + dx,
          dragStartRef.current.origY + dy,
          zoom,
        ),
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 1) {
      const remaining = Array.from(pointersRef.current.values())[0];
      dragStartRef.current = {
        x: remaining.x,
        y: remaining.y,
        origX: offset.x,
        origY: offset.y,
      };
    }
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

      const scaleToExport = EXPORT_W / viewport.width;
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

  const { baseW, baseH } = getBaseDims();

  return (
    <AnimatePresence>
      {isOpen && imageSrc && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[105] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="w-full max-w-sm max-h-[94dvh] overflow-y-auto bg-white rounded-3xl p-4 sm:p-5 shadow-2xl border border-slate-100 flex flex-col gap-3.5"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                  Crop &amp; Frame (9:16)
                  {slotNumber !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      Slot {slotNumber}
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                  <Move className="w-3 h-3 flex-shrink-0" /> Drag to pan, pinch
                  or slide to zoom
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close crop modal"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Landscape Auto-Fit Notice */}
            {isLandscapeAutoPrompt && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 leading-snug">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong className="font-bold">Wide photo detected.</strong>{" "}
                  Slide left or right to keep your subject centered.
                </span>
              </div>
            )}

            {/* Responsive 9:16 Interactive Crop Viewport */}
            <div className="flex justify-center">
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ width: viewport.width, height: viewport.height }}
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
            <div className="flex items-center gap-2 px-0.5">
              <button
                type="button"
                onClick={() => handleZoomChange(zoom - 0.15)}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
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
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono font-bold text-slate-500 w-9 text-right">
                {zoom.toFixed(1)}x
              </span>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setOffset({ x: 0, y: 0 });
                }}
                title="Reset zoom & position"
                className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              {isLandscapeAutoPrompt && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Skip
                </button>
              )}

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
                    ? `Apply & Next (${queueRemaining})`
                    : "Apply Crop"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
