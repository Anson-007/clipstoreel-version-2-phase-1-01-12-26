"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Zap,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Sparkles,
  UploadCloud,
  Download,
  ArrowRight,
  Film,
} from "lucide-react";

interface HowItWorksVideoProps {
  /** Drop your 16:9 kinetic explainer URL here once rendered (e.g. "/how-it-works.mp4" or Supabase public URL) */
  videoSrc?: string;
  posterSrc?: string;
}

const STEPS = [
  {
    num: "01",
    title: "Pick a Beat-Synced Template",
    desc: "Choose from viral trends, product promos, or cinematic reels.",
    icon: Sparkles,
    color: "text-purple-600 bg-purple-50 border-purple-200/80",
  },
  {
    num: "02",
    title: "Drop Your Photos or Clips",
    desc: "Our engine maps every cut, zoom, and transition right on the beat.",
    icon: UploadCloud,
    color: "text-indigo-600 bg-indigo-50 border-indigo-200/80",
  },
  {
    num: "03",
    title: "Export 1080p on Your GPU",
    desc: "Instant in-browser rendering with zero cloud queue wait time.",
    icon: Download,
    color: "text-emerald-600 bg-emerald-50 border-emerald-200/80",
  },
];

export const HowItWorksVideo: React.FC<HowItWorksVideoProps> = ({
  videoSrc,
  posterSrc,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  // Auto-play muted when scrolled into view; pause when scrolled away
  useEffect(() => {
    if (!videoSrc || !containerRef.current) return;
    const node = containerRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const vid = videoRef.current;
        if (!vid) return;
        if (entry.isIntersecting && !userPaused) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.45 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [videoSrc, userPaused]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      setUserPaused(false);
      vid.play().catch(() => {});
    } else {
      setUserPaused(true);
      vid.pause();
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    const next = !isMuted;
    setIsMuted(next);
    if (vid) vid.muted = next;
  };

  const handleFullscreen = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.requestFullscreen) {
      void vid.requestFullscreen();
    }
  };

  return (
    <section
      id="how-it-works"
      className="py-10 sm:py-14 px-4 sm:px-6 max-w-6xl mx-auto"
    >
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] sm:text-xs font-bold mb-2.5">
          <Zap className="w-3.5 h-3.5 text-indigo-600" />
          <span>Instant GPU Pipeline</span>
        </div>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-950 tracking-tight">
          How Clips to Reel Works
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          From raw gallery photos to beat-matched 9:16 viral reels in under 30
          seconds—all inside your browser.
        </p>
      </div>

      {/* 16:9 Video Stage */}
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45 }}
        className="relative rounded-[1.75rem] sm:rounded-[2rem] p-1.5 sm:p-2 bg-gradient-to-br from-purple-500/25 via-indigo-500/15 to-pink-500/25 shadow-2xl shadow-purple-500/10"
      >
        <div className="relative aspect-video w-full rounded-[1.4rem] sm:rounded-[1.65rem] overflow-hidden bg-slate-950 border border-white/10">
          {videoSrc ? (
            <>
              <video
                ref={videoRef}
                src={videoSrc}
                poster={posterSrc}
                muted={isMuted}
                loop
                playsInline
                preload="metadata"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onClick={togglePlay}
                className="w-full h-full object-cover cursor-pointer"
              />

              {/* Glassmorphic Controls Overlay */}
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-bold border border-white/15 transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-white" />
                      Play
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMute}
                    title={isMuted ? "Unmute video" : "Mute video"}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/55 hover:bg-black/75 backdrop-blur-md text-white text-xs font-bold border border-white/15 transition-colors cursor-pointer"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-white/80" />
                        <span className="hidden sm:inline">Sound Off</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="hidden sm:inline">Sound On</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleFullscreen}
                    title="Fullscreen"
                    className="h-8 w-8 rounded-xl bg-black/55 hover:bg-black/75 backdrop-blur-md text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Clean Branded 16:9 Placeholder Ready for Your Kinetic Walkthrough Video */
            <div className="relative w-full h-full flex flex-col items-center justify-center text-center p-6 sm:p-10 overflow-hidden">
              {posterSrc && (
                <img
                  src={posterSrc}
                  alt="How Clips to Reel Works"
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
              )}

              {/* Subtle Animated Ambient Glows */}
              <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-purple-600/30 blur-[100px] pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/25 blur-[100px] pointer-events-none" />
              <div
                className="absolute inset-0 opacity-[0.07] pointer-events-none"
                style={{
                  backgroundImage:
                    "radial-gradient(#ffffff 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />

              <div className="relative z-10 max-w-lg space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-purple-200 text-[10px] sm:text-xs font-bold backdrop-blur-md">
                  <Film className="w-3.5 h-3.5 text-purple-300" />
                  16:9 Kinetic Walkthrough Video
                </div>

                {/* Animated Play Emblem */}
                <div className="mx-auto relative flex items-center justify-center">
                  <span className="absolute h-20 w-20 rounded-full bg-purple-500/30 animate-ping" />
                  <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 text-white flex items-center justify-center shadow-2xl shadow-purple-500/40 border border-white/25">
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white ml-1" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                    Drop Photos &rarr; Beat Sync &rarr; Export 1080p MP4
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300/80">
                    Motion-graphic walkthrough coming soon. Try any live
                    template in your browser right now.
                  </p>
                </div>

                <div className="pt-1">
                  <Link
                    href="/trends"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-950 hover:bg-purple-50 text-xs font-black shadow-lg transition-transform hover:scale-[1.02]"
                  >
                    Try a Live Template
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* 3-Step Scannable Summary Strip */}
      <div className="mt-5 sm:mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-sm flex items-start gap-3.5"
            >
              <div
                className={`h-10 w-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${step.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-mono font-black text-slate-400 tracking-wider">
                  STEP {step.num}
                </span>
                <h3 className="text-sm font-black text-slate-900 leading-snug">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
