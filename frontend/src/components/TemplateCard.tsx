"use client";

import React, { useState, useRef, useMemo } from "react";
import Link from "next/link";
import {
  Music,
  Volume2,
  VolumeX,
  Camera,
  Film,
  Layers,
  Crown,
} from "lucide-react";
import {
  ALL_TEMPLATES,
  FEATURED_TEMPLATES,
  TRENDING_TEMPLATES,
  TemplateItem,
} from "../data/templates";

export { ALL_TEMPLATES, FEATURED_TEMPLATES, TRENDING_TEMPLATES };
export type { TemplateItem };

interface TemplateCardProps {
  tpl?: TemplateItem;
  variant?: "trending" | "featured";
  // Legacy props fallback in case any older page passes individual props
  title?: string;
  slug?: string;
  duration?: string;
  thumbnail?: string;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  tpl: propTpl,
  variant,
  title: legacyTitle,
  slug: legacySlug,
  duration: legacyDuration,
  thumbnail: legacyThumbnail,
}) => {
  const resolvedTpl: TemplateItem = useMemo(() => {
    if (propTpl) return propTpl;
    const found = ALL_TEMPLATES.find(
      (t) => t.id === legacySlug || t.title === legacyTitle,
    );
    if (found) return found;
    return {
      id: legacySlug || "template",
      title: legacyTitle || "Template",
      subtitle: "Beat-Synced Reel Preset",
      bpm: "110 BPM",
      category: "Trends",
      tag: "Beat Sync",
      duration: legacyDuration || "12.0s",
      cutsCount: 12,
      maxSlots: 10,
      mediaType: "photos",
      requiredMediaLabel: "10 Photos",
      thumbnail: legacyThumbnail || "/a1.png",
      previewSnippet: legacyThumbnail || "/a1.png",
      previewVideo: `/previews/${legacySlug || "template"}.mp4`,
      defaultMedia: [],
      href: `/preset/${legacySlug || "template"}`,
      audioName: "Audio.mp3",
      badgeColor: "from-purple-600 via-indigo-600 to-violet-600",
    };
  }, [propTpl, legacySlug, legacyTitle, legacyDuration, legacyThumbnail]);

  const isTrending =
    variant === "trending" ||
    (!variant && TRENDING_TEMPLATES.some((t) => t.id === resolvedTpl.id));
  const isPremium = Boolean(resolvedTpl.isPremium);

  const prefix = isTrending ? "TT" : "FT";
  const folder = isTrending ? "TT Thumbnails" : "FT Thumbnails";
  const noSpaceTitle = resolvedTpl.title.replace(/\s+/g, "");
  const capitalizedSlug =
    resolvedTpl.id.charAt(0).toUpperCase() + resolvedTpl.id.slice(1);

  // Candidate chains so minor filename differences (spaces vs hyphens vs .jpg) never break
  const imgCandidates = useMemo(
    () =>
      Array.from(
        new Set([
          resolvedTpl.thumbnail,
          `/thumbnails/${prefix}${resolvedTpl.title}.png`,
          `/thumbnails/${prefix}${noSpaceTitle}.png`,
          `/thumbnails/${prefix}${resolvedTpl.title}.jpg`,
          `/thumbnails/${prefix}${noSpaceTitle}.jpg`,
          resolvedTpl.previewSnippet,
        ]),
      ).filter(Boolean),
    [resolvedTpl, prefix, noSpaceTitle],
  );

  const videoCandidates = useMemo(
    () =>
      Array.from(
        new Set([
          resolvedTpl.previewVideo,
          `/previews/${folder}/${prefix}${resolvedTpl.title}.mp4`,
          `/previews/${folder}/${prefix}${capitalizedSlug}.mp4`,
          `/previews/${folder}/${prefix}${noSpaceTitle}.mp4`,
          `/previews/${resolvedTpl.id}.mp4`,
        ]),
      ).filter(Boolean),
    [resolvedTpl, folder, prefix, capitalizedSlug, noSpaceTitle],
  );

  const [imgIdx, setImgIdx] = useState(0);
  const [vidIdx, setVidIdx] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);

  const handleMouseEnter = () => {
    setIsHovering(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setIsVideoPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const activeImgSrc =
    imgCandidates[Math.min(imgIdx, imgCandidates.length - 1)];
  const activeVidSrc =
    videoCandidates[Math.min(vidIdx, videoCandidates.length - 1)];

  const accentBorderHover = isPremium
    ? "hover:border-amber-400 hover:shadow-amber-500/20"
    : isTrending
      ? "hover:border-rose-400 hover:shadow-rose-500/15"
      : "hover:border-purple-400 hover:shadow-purple-500/15";

  const bpmPillHover = isTrending
    ? "group-hover:bg-rose-600 group-hover:text-white"
    : "group-hover:bg-purple-600 group-hover:text-white";

  const bpmIconColor = isTrending
    ? "text-rose-600 group-hover:text-white"
    : "text-purple-600 group-hover:text-white";

  const cutsLabelColor = isTrending ? "text-rose-300" : "text-purple-300";

  return (
    <Link
      href={resolvedTpl.href}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative flex flex-col rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-sm hover:shadow-2xl ${accentBorderHover} transition-all duration-300 sm:hover:-translate-y-2 overflow-hidden cursor-pointer`}
    >
      <div className="relative aspect-[9/13.5] w-full overflow-hidden bg-slate-900">
        {/* Static Thumbnail */}
        <img
          src={activeImgSrc}
          alt={resolvedTpl.title}
          onError={() => {
            if (imgIdx < imgCandidates.length - 1) {
              setImgIdx((prev) => prev + 1);
            }
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out z-10 ${
            isHovering && isVideoPlaying
              ? "opacity-0 scale-105"
              : "opacity-100 group-hover:scale-105"
          }`}
        />

        {/* Hover Preview Video */}
        <video
          ref={videoRef}
          src={activeVidSrc}
          muted={isMuted}
          playsInline
          loop
          preload="metadata"
          onPlaying={() => setIsVideoPlaying(true)}
          onError={() => {
            if (vidIdx < videoCandidates.length - 1) {
              setVidIdx((prev) => prev + 1);
            }
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-out z-0 ${
            isHovering && isVideoPlaying ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Top-Left: BPM Pill + Optional PRO Badge */}
        <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 flex flex-col items-start gap-1 z-20">
          <div
            className={`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-white/95 backdrop-blur border border-white/50 text-[8px] sm:text-[10px] font-bold text-slate-800 shadow-sm ${bpmPillHover} transition-colors duration-200`}
          >
            <Music className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${bpmIconColor}`} />
            {resolvedTpl.bpm}
          </div>

          {isPremium && (
            <div className="inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 text-[8px] sm:text-[9px] font-black tracking-wide uppercase shadow-md border border-amber-200/80">
              <Crown className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-slate-950" />
              PRO
            </div>
          )}
        </div>

        {/* Top-Right: Duration Badge + Hover Audio Mute/Unmute Toggle */}
        <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 flex items-center gap-1 sm:gap-1.5 z-20">
          {isHovering && (
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? "Unmute preview" : "Mute preview"}
              className="h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-black/70 hover:bg-black/90 text-white backdrop-blur flex items-center justify-center shadow-md border border-white/20 transition-transform hover:scale-110 cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/90" />
              ) : (
                <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
              )}
            </button>
          )}
          <div className="px-1.5 sm:px-2 py-0.5 rounded-md bg-black/60 backdrop-blur text-[8px] sm:text-[10px] font-bold text-white shadow-sm">
            {resolvedTpl.duration}
          </div>
        </div>

        {/* Bottom Overlay: Required Media Badge + Cuts + Title */}
        <div className="absolute inset-x-0 bottom-0 p-2 sm:p-3 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex flex-col justify-end z-20">
          <div className="flex items-center justify-between gap-1 mb-0.5">
            <span
              className={`text-[8px] sm:text-[10px] font-bold ${cutsLabelColor} uppercase tracking-wider truncate`}
            >
              {resolvedTpl.cutsCount} Cuts
            </span>
            <span className="inline-flex items-center gap-0.5 sm:gap-1 px-1 sm:px-1.5 py-0.5 rounded bg-white/15 backdrop-blur-sm text-[8px] sm:text-[9px] font-bold text-white border border-white/15 truncate">
              {resolvedTpl.mediaType === "videos" ? (
                <Film className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-amber-300 flex-shrink-0" />
              ) : resolvedTpl.mediaType === "mixed" ? (
                <Layers className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-amber-300 flex-shrink-0" />
              ) : (
                <Camera className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-amber-300 flex-shrink-0" />
              )}
              <span className="truncate">{resolvedTpl.requiredMediaLabel}</span>
            </span>
          </div>
          <h3 className="text-xs sm:text-sm font-bold text-white leading-tight truncate">
            {resolvedTpl.title}
          </h3>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-2 sm:p-3 flex flex-col gap-1.5 sm:gap-2.5 flex-1 justify-between bg-white z-20">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:block h-7 w-7 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0 bg-slate-100">
            <img
              src={activeImgSrc}
              alt="Snippet"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-slate-800 truncate">
              {resolvedTpl.subtitle}
            </p>
            <p className="text-[9px] sm:text-[10px] text-slate-400 font-mono truncate">
              {resolvedTpl.audioName}
            </p>
          </div>
        </div>
        <div
          className={`w-full py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold shadow-sm text-center transition-colors inline-flex items-center justify-center gap-1 ${
            isPremium
              ? "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 group-hover:from-amber-400 group-hover:to-rose-500 text-white"
              : "bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 group-hover:from-purple-500 group-hover:to-indigo-500 text-white"
          }`}
        >
          {isPremium && <Crown className="w-3 h-3" />}
          {isPremium ? "Use Pro Template" : "Use Template"}
        </div>
      </div>
    </Link>
  );
};
