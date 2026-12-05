"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Volume2,
  VolumeX,
  Crown,
  Layers,
} from "lucide-react";
import { TRENDING_TEMPLATES, type TemplateItem } from "../data/templates";
import type { HeroSpotlightConfig } from "../lib/backend/homeConfig";

const TRENDING_ID_SET = new Set(TRENDING_TEMPLATES.map((t) => t.id));
const THUMBNAIL_HOLD_MS = 1000;
const GLIDE_EASE = [0.22, 1, 0.36, 1] as const;

function buildVideoCandidates(tpl: TemplateItem): string[] {
  const isTrending = TRENDING_ID_SET.has(tpl.id);
  const prefix = isTrending ? "TT" : "FT";
  const folder = isTrending ? "TT Thumbnails" : "FT Thumbnails";
  const noSpaceTitle = tpl.title.replace(/\s+/g, "");
  const capitalizedSlug = tpl.id.charAt(0).toUpperCase() + tpl.id.slice(1);

  return Array.from(
    new Set([
      tpl.previewVideo,
      `/previews/${folder}/${prefix}${tpl.title}.mp4`,
      `/previews/${folder}/${prefix}${capitalizedSlug}.mp4`,
      `/previews/${folder}/${prefix}${noSpaceTitle}.mp4`,
      `/previews/${tpl.id}.mp4`,
    ]),
  ).filter(Boolean);
}

function getContrastTextColor(hex: string): string {
  const cleaned = hex.replace("#", "");
  if (cleaned.length !== 6) return "#FFFFFF";
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#020617" : "#FFFFFF";
}

function getCircularOffset(
  index: number,
  activeIndex: number,
  length: number,
): number {
  if (length <= 1) return 0;
  let diff = index - activeIndex;
  const half = Math.floor(length / 2);
  if (diff > half) diff -= length;
  if (diff < -half) diff += length;
  return diff;
}

export function resolveSpotlightTemplates(
  spotlight: HeroSpotlightConfig | null,
  activeTemplates: TemplateItem[],
): TemplateItem[] {
  if (!spotlight || !spotlight.enabled) return [];
  const ids = Array.isArray(spotlight.template_ids)
    ? spotlight.template_ids
    : [];
  if (ids.length === 0) return [];

  const byId = new Map(activeTemplates.map((t) => [t.id, t]));
  return ids
    .map((id) => byId.get(id))
    .filter((t): t is TemplateItem => Boolean(t))
    .slice(0, 5);
}

interface FanCardContentProps {
  tpl: TemplateItem;
  isActive: boolean;
  isHovered: boolean;
  isMuted: boolean;
  primaryColor: string;
  secondaryColor: string;
  badgeText: string;
  badgeTextColor: string;
  compact: boolean;
  onToggleMute: (e: React.MouseEvent) => void;
}

const FanCardContent: React.FC<FanCardContentProps> = React.memo(
  ({
    tpl,
    isActive,
    isHovered,
    isMuted,
    primaryColor,
    secondaryColor,
    badgeText,
    badgeTextColor,
    compact,
    onToggleMute,
  }) => {
    const candidates = useMemo(() => buildVideoCandidates(tpl), [tpl]);
    const [vidIdx, setVidIdx] = useState(0);
    const [delayElapsed, setDelayElapsed] = useState(false);
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    // Wait 1s after centering (well after the 0.62s slide finishes) before mounting/playing video
    useEffect(() => {
      setDelayElapsed(false);
      setIsVideoPlaying(false);
      if (!isActive) return;

      const timer = window.setTimeout(() => {
        setDelayElapsed(true);
      }, THUMBNAIL_HOLD_MS);

      return () => window.clearTimeout(timer);
    }, [isActive, tpl.id]);

    useEffect(() => {
      setVidIdx(0);
      setIsVideoPlaying(false);
    }, [tpl.id]);

    const shouldMountVideo = isActive && delayElapsed;

    useEffect(() => {
      const vid = videoRef.current;
      if (!vid || !shouldMountVideo) return;
      vid.defaultMuted = isMuted;
      vid.muted = isMuted;
      vid.play().catch(() => {});
    }, [shouldMountVideo, isMuted, vidIdx]);

    const activeVidSrc = candidates[Math.min(vidIdx, candidates.length - 1)];
    const showMuteControl = isActive && (isVideoPlaying || isHovered);

    return (
      <div className="relative w-full h-full">
        {/* Floating Top-Right Theme Badge Pill on Active Center Card */}
        {badgeText && (
          <div
            className={`absolute -top-3 right-2 z-30 inline-flex items-center gap-1 rounded-full font-black uppercase tracking-wide shadow-lg whitespace-nowrap transition-all duration-300 pointer-events-none ${
              compact ? "px-2 py-0.5 text-[8px]" : "px-2.5 py-1 text-[10px]"
            } ${isActive ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              color: badgeTextColor,
              boxShadow: `0 6px 18px -4px ${primaryColor}bb`,
            }}
          >
            <Sparkles className={compact ? "w-2.5 h-2.5" : "w-3 h-3"} />
            {badgeText}
          </div>
        )}

        {/* Main Clipped Card Body */}
        <div
          className="relative w-full h-full rounded-[1.25rem] sm:rounded-[1.45rem] overflow-hidden bg-slate-950 transition-[border-color,box-shadow] duration-500"
          style={{
            border: isActive
              ? `2px solid ${primaryColor}`
              : "1.5px solid rgba(255,255,255,0.85)",
            boxShadow: isActive
              ? `0 22px 48px -14px ${primaryColor}88, 0 12px 26px -10px rgba(15,23,42,0.35)`
              : "0 14px 30px -14px rgba(15,23,42,0.28)",
          }}
        >
          {/* Crisp Poster Thumbnail */}
          <img
            src={tpl.thumbnail}
            alt={tpl.title}
            draggable={false}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 z-10 ${
              shouldMountVideo && isVideoPlaying ? "opacity-0" : "opacity-100"
            }`}
          />

          {/* Deferred Auto-Playing Muted Preview Video (Never decodes mid-glide) */}
          {shouldMountVideo && activeVidSrc && (
            <video
              ref={videoRef}
              src={activeVidSrc}
              autoPlay
              muted={isMuted}
              playsInline
              loop
              preload="auto"
              onPlaying={() => setIsVideoPlaying(true)}
              onError={() => {
                if (vidIdx < candidates.length - 1) {
                  setVidIdx((prev) => prev + 1);
                }
              }}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 z-0 ${
                isVideoPlaying ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Top-Left Clips/Cuts Pill */}
          <div
            className={`absolute top-2 left-2 z-20 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-md text-slate-900 font-bold shadow-sm border border-white/60 ${
              compact ? "px-1.5 py-0.5 text-[8px]" : "px-2 py-0.5 text-[10px]"
            }`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: primaryColor }}
            />
            {tpl.cutsCount} Cuts
          </div>

          {/* Optional PRO Tag on Center Card */}
          {isActive && tpl.isPremium && (
            <div
              className={`absolute top-8 left-2 z-20 inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-black uppercase shadow ${
                compact ? "px-1.5 py-0.5 text-[7px]" : "px-2 py-0.5 text-[9px]"
              }`}
            >
              <Crown className="w-2.5 h-2.5 fill-slate-950" />
              PRO
            </div>
          )}

          {/* Mute/Unmute Toggle */}
          {showMuteControl && (
            <button
              type="button"
              onClick={onToggleMute}
              title={isMuted ? "Unmute preview" : "Mute preview"}
              className={`absolute bottom-2.5 right-2.5 z-30 rounded-full bg-black/70 hover:bg-black/90 text-white backdrop-blur-md border border-white/25 flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                compact ? "h-6 w-6" : "h-7 w-7"
              }`}
            >
              {isMuted ? (
                <VolumeX
                  className={
                    compact
                      ? "w-3 h-3 text-white/90"
                      : "w-3.5 h-3.5 text-white/90"
                  }
                />
              ) : (
                <Volume2
                  className={
                    compact
                      ? "w-3 h-3 text-emerald-400"
                      : "w-3.5 h-3.5 text-emerald-400"
                  }
                />
              )}
            </button>
          )}

          {/* Subtle scrim on side cards for visual depth */}
          <div
            className={`absolute inset-0 bg-slate-950/12 pointer-events-none z-20 transition-opacity duration-500 ${
              isActive ? "opacity-0" : "opacity-100"
            }`}
          />
        </div>
      </div>
    );
  },
);

FanCardContent.displayName = "FanCardContent";

interface HeroThemeSpotlightProps {
  spotlight: HeroSpotlightConfig;
  templates: TemplateItem[];
  isPreview?: boolean;
  compact?: boolean;
}

export const HeroThemeSpotlight: React.FC<HeroThemeSpotlightProps> = ({
  spotlight,
  templates,
  isPreview = false,
  compact = false,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCenterHovered, setIsCenterHovered] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const prevOffsetsRef = useRef<Record<string, number>>({});
  const progressBarRef = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const cycleMs = Math.max(
    2000,
    Math.min(10000, Math.round(Number(spotlight.cycle_seconds || 3.5) * 1000)),
  );

  useEffect(() => {
    if (activeIndex >= templates.length) {
      setActiveIndex(0);
      elapsedRef.current = 0;
    }
  }, [templates.length, activeIndex]);

  // Zero-re-render 60fps progress bar + cycle scheduler via requestAnimationFrame
  useEffect(() => {
    if (templates.length <= 1) {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(1)";
      }
      return;
    }

    if (isPaused) {
      lastFrameTimeRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const delta = Math.min(100, now - lastFrameTimeRef.current);
      lastFrameTimeRef.current = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= cycleMs) {
        elapsedRef.current = 0;
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = "scaleX(0)";
        }
        setActiveIndex((idx) => (idx + 1) % templates.length);
        return;
      }

      if (progressBarRef.current) {
        const ratio = Math.min(1, elapsedRef.current / cycleMs);
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameTimeRef.current = null;
    };
  }, [templates.length, isPaused, cycleMs, activeIndex]);

  const currentOffsets = useMemo(() => {
    const map: Record<string, number> = {};
    templates.forEach((tpl, idx) => {
      map[tpl.id] = getCircularOffset(idx, activeIndex, templates.length);
    });
    return map;
  }, [templates, activeIndex]);

  useEffect(() => {
    prevOffsetsRef.current = currentOffsets;
  }, [currentOffsets]);

  if ((!isPreview && !spotlight.enabled) || templates.length === 0) {
    return null;
  }

  const activeTpl = templates[activeIndex] || templates[0];
  const primary = spotlight.primary_color || "#7c3aed";
  const secondary = spotlight.secondary_color || "#ec4899";
  const badgeTextColor = getContrastTextColor(primary);

  const waveOpacity =
    spotlight.ambient_intensity === "vivid"
      ? 0.42
      : spotlight.ambient_intensity === "subtle"
        ? 0.16
        : 0.28;

  const destinationHref =
    spotlight.redirect_mode === "category" && spotlight.redirect_category
      ? `/trends?category=${encodeURIComponent(spotlight.redirect_category)}`
      : `/trends?theme=${encodeURIComponent(spotlight.slug || "featured")}`;

  const handleSelectCard = (idx: number) => {
    elapsedRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(0)";
    }
    setActiveIndex(idx);
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMuted((prev) => !prev);
  };

  const cardWidthClass = compact
    ? "w-[116px] sm:w-[126px]"
    : "w-[150px] sm:w-[178px] xl:w-[192px]";
  const stageHeightClass = compact
    ? "h-[225px] sm:h-[245px]"
    : "h-[278px] sm:h-[328px] xl:h-[348px]";

  const innerOffsetX = compact ? 84 : isMobile ? 102 : 148;
  const outerOffsetX = compact ? 150 : isMobile ? 170 : 254;

  const infoBarContent = (
    <div className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/85 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.16)] px-4 py-3 sm:px-5 sm:py-3.5 transition-all duration-300 group-hover/bar:shadow-[0_18px_40px_-12px_rgba(15,23,42,0.22)] group-hover/bar:-translate-y-0.5">
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0 min-w-0">
          <div
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center flex-shrink-0 border"
            style={{
              backgroundColor: `${primary}16`,
              borderColor: `${primary}38`,
              color: primary,
            }}
          >
            <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0 text-left">
            <p className="text-xs sm:text-sm font-black text-slate-950 leading-tight truncate max-w-[145px] sm:max-w-[190px]">
              {spotlight.title || "Featured Theme"}
            </p>
            <span
              className="inline-block text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider mt-0.5 truncate max-w-[145px]"
              style={{ color: primary }}
            >
              {spotlight.badge_text || "FEATURED DROP"}
            </span>
          </div>
        </div>

        <div className="hidden sm:block h-8 w-px bg-slate-200/90 flex-shrink-0" />

        <div className="flex items-center justify-end sm:justify-between gap-2.5 flex-1 min-w-0">
          <p className="hidden sm:block text-[11px] sm:text-xs font-medium text-slate-600 leading-snug line-clamp-2 text-left">
            {spotlight.subtitle || activeTpl.subtitle}
          </p>

          <span
            className="h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover/bar:translate-x-0.5"
            style={{
              backgroundColor: `${primary}18`,
              color: primary,
            }}
          >
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>

      {(spotlight.subtitle || activeTpl.subtitle) && (
        <p className="sm:hidden mt-2 pt-2 border-t border-slate-100 text-[11px] font-medium text-slate-500 leading-snug line-clamp-2 text-left">
          {spotlight.subtitle || activeTpl.subtitle}
        </p>
      )}

      {/* GPU-Composited 60fps Progress Bar */}
      <div className="absolute bottom-0 inset-x-0 h-[2.5px] bg-slate-100 overflow-hidden">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left will-change-transform"
          style={{
            transform: "scaleX(0)",
            background: `linear-gradient(90deg, ${primary}, ${secondary})`,
          }}
        />
      </div>
    </div>
  );

  return (
    <div
      className="relative w-full select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setIsCenterHovered(false);
      }}
    >
      {/* 3D FLOATING FAN STAGE */}
      <div
        className={`relative w-full ${stageHeightClass} flex items-center justify-center overflow-visible`}
        style={{ perspective: "1200px" }}
      >
        {/* Ambient Aura & Flowing Silk Waves */}
        <div
          className="absolute inset-x-4 top-2 bottom-4 rounded-full blur-[64px] pointer-events-none transition-colors duration-500"
          style={{
            background: `radial-gradient(ellipse at 35% 40%, ${primary}, transparent 65%), radial-gradient(ellipse at 70% 50%, ${secondary}, transparent 65%)`,
            opacity: waveOpacity,
          }}
        />

        <svg
          viewBox="0 0 760 340"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        >
          <defs>
            <linearGradient
              id={`fanWave-${spotlight.slug || "theme"}`}
              x1="0%"
              y1="50%"
              x2="100%"
              y2="50%"
            >
              <stop offset="0%" stopColor={primary} stopOpacity="0.04" />
              <stop offset="30%" stopColor={primary} stopOpacity="0.34" />
              <stop offset="70%" stopColor={secondary} stopOpacity="0.32" />
              <stop offset="100%" stopColor={secondary} stopOpacity="0.04" />
            </linearGradient>
          </defs>
          <path
            d="M 20 190 C 130 50, 250 30, 380 120 C 510 210, 620 40, 740 165"
            stroke={`url(#fanWave-${spotlight.slug || "theme"})`}
            strokeWidth="36"
            strokeLinecap="round"
            style={{ opacity: Math.min(1, waveOpacity * 2.2) }}
          />
          <path
            d="M 40 235 C 170 110, 280 250, 410 140 C 540 30, 640 185, 730 130"
            stroke={`url(#fanWave-${spotlight.slug || "theme"})`}
            strokeWidth="16"
            strokeLinecap="round"
            style={{ opacity: Math.min(1, waveOpacity * 1.8) }}
          />
        </svg>

        {/* Rotating 3D Cards (Stable wrappers — zero unmounts between slides) */}
        {templates.map((tpl, idx) => {
          const offset = currentOffsets[tpl.id] ?? 0;
          const prevOffset = prevOffsetsRef.current[tpl.id] ?? offset;
          const wrapThreshold = templates.length <= 3 ? 1 : 2;
          const isWrapping = Math.abs(offset - prevOffset) > wrapThreshold;

          const isActive = offset === 0;
          const absOffset = Math.abs(offset);
          const hideOuterOnSmall = isMobile && absOffset >= 2;

          let xPos = 0;
          if (templates.length === 2) {
            xPos = isActive ? -20 : innerOffsetX * 0.8;
          } else if (absOffset === 1) {
            xPos = offset * innerOffsetX;
          } else if (absOffset >= 2) {
            xPos = Math.sign(offset) * outerOffsetX;
          }

          const scale = isActive ? 1 : absOffset === 1 ? 0.85 : 0.72;
          const rotateY = isActive ? 0 : offset * -12;
          const yPos = isActive ? -4 : absOffset === 1 ? 8 : 16;
          const targetOpacity = hideOuterOnSmall
            ? 0
            : isActive
              ? 1
              : absOffset === 1
                ? 0.94
                : 0.82;
          const zIndex = isWrapping
            ? 5
            : isActive
              ? 30
              : absOffset === 1
                ? 20
                : 10;

          return (
            <motion.div
              key={tpl.id}
              initial={false}
              animate={{
                x: xPos,
                y: yPos,
                scale,
                rotateY,
                opacity: isWrapping ? [0, targetOpacity] : targetOpacity,
              }}
              transition={
                isWrapping
                  ? {
                      x: { duration: 0 },
                      rotateY: { duration: 0 },
                      y: { duration: 0 },
                      scale: { duration: 0.45, ease: GLIDE_EASE },
                      opacity: { duration: 0.45, ease: "easeOut" },
                    }
                  : {
                      duration: 0.62,
                      ease: GLIDE_EASE,
                    }
              }
              style={{
                zIndex,
                transformStyle: "preserve-3d",
                willChange: "transform, opacity",
                backfaceVisibility: "hidden",
                pointerEvents: hideOuterOnSmall ? "none" : "auto",
              }}
              className={`absolute ${cardWidthClass} aspect-[9/14.5]`}
            >
              <Link
                href={destinationHref}
                onClick={(e) => {
                  if (isPreview || !isActive) {
                    e.preventDefault();
                    handleSelectCard(idx);
                  }
                }}
                onMouseEnter={() => {
                  if (isActive) setIsCenterHovered(true);
                }}
                onMouseLeave={() => {
                  if (isActive) setIsCenterHovered(false);
                }}
                aria-label={
                  isActive
                    ? `Explore ${spotlight.title} theme templates`
                    : `Bring ${tpl.title} to center`
                }
                className="block w-full h-full cursor-pointer focus:outline-none"
              >
                <FanCardContent
                  tpl={tpl}
                  isActive={isActive}
                  isHovered={isActive && isCenterHovered}
                  isMuted={isMuted}
                  primaryColor={primary}
                  secondaryColor={secondary}
                  badgeText={spotlight.badge_text || "NEW"}
                  badgeTextColor={badgeTextColor}
                  compact={compact}
                  onToggleMute={handleToggleMute}
                />
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* FLOATING WHITE THEME INFO BAR */}
      <div className={`relative z-20 ${compact ? "mt-2" : "mt-3 sm:mt-4"}`}>
        {isPreview ? (
          <div className="group/bar">{infoBarContent}</div>
        ) : (
          <Link
            href={destinationHref}
            className="group/bar block focus:outline-none cursor-pointer"
          >
            {infoBarContent}
          </Link>
        )}
      </div>
    </div>
  );
};
