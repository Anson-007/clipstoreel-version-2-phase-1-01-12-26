import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { OutroCard, OutroProps } from "./OutroCard";

export type OutroTransitionType = "cut" | "fade" | "slice" | "circle" | "slide";

interface FlashDropProps {
  photos: string[]; // Accepts 21 Video URLs and/or Photo URLs
  showOutro?: boolean;
  muteAudio?: boolean;
  outroData?: OutroProps & { transitionType?: OutroTransitionType };
}

interface StripSpec {
  id: number;
  leftPct: number;
  widthPct: number;
  topPct: number;
  heightPct: number;
  popFrame: number;
  hasFlash: boolean;
  flipFrame: number;
  sourceSlotIndex: number; // 0-based index into photos[]
}

interface MontageCutSpec {
  startFrame: number;
  endFrame: number;
  mediaIndex: number;
}

// Symmetric 5-strip vertical collage geometry matching the reference layout
const STRIPS: StripSpec[] = [
  {
    id: 1, // Far-Left
    leftPct: 6.4,
    widthPct: 10.6,
    topPct: 28,
    heightPct: 44,
    popFrame: 51,
    hasFlash: false,
    flipFrame: 76,
    sourceSlotIndex: 13, // Slot 14
  },
  {
    id: 2, // Center-Left
    leftPct: 19.6,
    widthPct: 15.8,
    topPct: 21,
    heightPct: 58,
    popFrame: 28,
    hasFlash: true,
    flipFrame: 85,
    sourceSlotIndex: 5, // Slot 6
  },
  {
    id: 3, // Center (tallest & widest)
    leftPct: 38.2,
    widthPct: 23.6,
    topPct: 16.5,
    heightPct: 66.5,
    popFrame: 8,
    hasFlash: false,
    flipFrame: 64,
    sourceSlotIndex: 2, // Slot 3
  },
  {
    id: 4, // Center-Right
    leftPct: 64.5,
    widthPct: 15.8,
    topPct: 21,
    heightPct: 58,
    popFrame: 16,
    hasFlash: true,
    flipFrame: 81,
    sourceSlotIndex: 10, // Slot 11
  },
  {
    id: 5, // Far-Right
    leftPct: 82.6,
    widthPct: 10.6,
    topPct: 28,
    heightPct: 44,
    popFrame: 40,
    hasFlash: true,
    flipFrame: 70,
    sourceSlotIndex: 12, // Slot 13
  },
];

// Phase 3 Rapid-Fire Cuts (before and after the f187–f219 whip-slide sequence)
const MONTAGE_CUTS_BEFORE_WHIP: MontageCutSpec[] = [
  { startFrame: 120, endFrame: 138, mediaIndex: 1 }, // Slot 2:  4.00s - 4.60s
  { startFrame: 138, endFrame: 153, mediaIndex: 2 }, // Slot 3:  4.60s - 5.10s (Strip 3 callback)
  { startFrame: 153, endFrame: 165, mediaIndex: 3 }, // Slot 4:  5.10s - 5.50s
  { startFrame: 165, endFrame: 177, mediaIndex: 4 }, // Slot 5:  5.50s - 5.90s
  { startFrame: 177, endFrame: 187, mediaIndex: 5 }, // Slot 6:  5.90s - 6.23s (Strip 2 callback)
];

const MONTAGE_CUTS_AFTER_WHIP: MontageCutSpec[] = [
  { startFrame: 219, endFrame: 234, mediaIndex: 8 }, //  Slot 9:  7.30s - 7.80s
  { startFrame: 234, endFrame: 252, mediaIndex: 9 }, //  Slot 10: 7.80s - 8.40s
  { startFrame: 252, endFrame: 261, mediaIndex: 10 }, // Slot 11: 8.40s - 8.70s (Strip 4 callback)
  { startFrame: 261, endFrame: 276, mediaIndex: 11 }, // Slot 12: 8.70s - 9.20s
  { startFrame: 276, endFrame: 288, mediaIndex: 12 }, // Slot 13: 9.20s - 9.60s (Strip 5 callback)
  { startFrame: 288, endFrame: 300, mediaIndex: 13 }, // Slot 14: 9.60s - 10.00s (Strip 1 callback)
  { startFrame: 300, endFrame: 315, mediaIndex: 14 }, // Slot 15: 10.00s - 10.50s
  { startFrame: 315, endFrame: 333, mediaIndex: 15 }, // Slot 16: 10.50s - 11.10s
  { startFrame: 333, endFrame: 348, mediaIndex: 16 }, // Slot 17: 11.10s - 11.60s
  { startFrame: 348, endFrame: 360, mediaIndex: 17 }, // Slot 18: 11.60s - 12.00s
  { startFrame: 360, endFrame: 372, mediaIndex: 18 }, // Slot 19: 12.00s - 12.40s
  { startFrame: 372, endFrame: 384, mediaIndex: 19 }, // Slot 20: 12.40s - 12.80s
  { startFrame: 384, endFrame: 397, mediaIndex: 20 }, // Slot 21: 12.80s - 13.23s
];

export const BASE_DURATION = 413; // 13.77s @ 30 FPS (includes 16-frame black tail f397–f413)
export const OUTRO_DURATION = 150; // 5.0s
const TRANSITION_FRAMES = 25;

export const getFlashDropTotalFrames = (
  showOutro: boolean = false,
  transition: string = "cut",
) => {
  const overlap = showOutro && transition !== "cut" ? TRANSITION_FRAMES : 0;
  return showOutro ? BASE_DURATION + OUTRO_DURATION - overlap : BASE_DURATION;
};

export const isVideoMediaUrl = (url: string | null | undefined): boolean => {
  if (!url) return false;
  return (
    url.startsWith("data:video/") ||
    url.includes("#video") ||
    /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url)
  );
};

const getSafeMediaSrc = (src: string | null | undefined): string | null => {
  if (!src) return null;
  const cleanUrl = src.replace(/#(video|image)$/, "");
  if (
    cleanUrl.startsWith("http") ||
    cleanUrl.startsWith("data:") ||
    cleanUrl.startsWith("blob:")
  ) {
    return cleanUrl;
  }
  return staticFile(
    cleanUrl.startsWith("/") ? cleanUrl.substring(1) : cleanUrl,
  );
};

const MediaFill: React.FC<{
  rawUrl: string | null;
  style?: React.CSSProperties;
  alt?: string;
}> = ({ rawUrl, style, alt = "Media" }) => {
  const isVideo = isVideoMediaUrl(rawUrl);
  const safeSrc = getSafeMediaSrc(rawUrl);
  if (!safeSrc) return null;

  if (isVideo) {
    const { objectFit: _ignoredObjectFit, ...videoStyle } = style || {};
    return (
      <Video
        src={safeSrc}
        muted
        objectFit="cover"
        style={{
          width: "100%",
          height: "100%",
          ...videoStyle,
        }}
      />
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        ...style,
      }}
    />
  );
};

const MontageCutSlide: React.FC<{
  rawUrl: string | null;
  duration: number;
  index: number;
}> = ({ rawUrl, duration, index }) => {
  const localFrame = useCurrentFrame();
  // Crisp micro punch zoom on each rapid beat cut
  const scale = interpolate(localFrame, [0, 3, duration], [1.05, 1.02, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale.toFixed(4)})`,
      }}
    >
      <MediaFill rawUrl={rawUrl} alt={`Cut ${index + 1}`} />
    </AbsoluteFill>
  );
};

// Phase 3B (f187–f219): Full-bleed Vertical Whip-Slide + Warm Flash (Slot 7 -> Slot 8)
const WhipSlideSequence: React.FC<{
  firstUrl: string | null;
  secondUrl: string | null;
}> = ({ firstUrl, secondUrl }) => {
  const localFrame = useCurrentFrame(); // 0 = global f187, 14 = global f201 (0:06.7s), 31 = global f218

  // Whip runs across frames 11 -> 18 (peaks right on the 0:06.7s beat at localFrame 14)
  const whipProgress = interpolate(localFrame, [11, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const firstTranslateY = interpolate(whipProgress, [0, 1], [0, -100]);
  const secondTranslateY = interpolate(whipProgress, [0, 1], [100, 0]);

  // Subtle punch-in on Slot 7 before whip, punch-settle on Slot 8 after whip
  const firstScale = interpolate(localFrame, [0, 4, 12], [1.05, 1.02, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const secondScale = interpolate(localFrame, [17, 21, 32], [1.05, 1.02, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Vertical motion-blur stretch during the whip peak (echoing Phase 2 blur flips)
  const whipIntensity = interpolate(localFrame, [11, 14.5, 18], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blurPx = whipIntensity * 12;
  const stretchY = 1 + whipIntensity * 0.14;

  // 2-frame warm cream-white flash right at the handoff (localFrame 13–16)
  const flashOpacity = interpolate(
    localFrame,
    [12, 14, 15, 17],
    [0, 0.85, 0.7, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* Slot 7: Full-bleed until it whips upward out of frame */}
      {localFrame <= 18 && (
        <AbsoluteFill
          style={{
            transform: `translateY(${firstTranslateY.toFixed(2)}%) scale(${firstScale.toFixed(4)}) scaleY(${stretchY.toFixed(3)})`,
            filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
          }}
        >
          <MediaFill rawUrl={firstUrl} alt="Whip Out Clip" />
        </AbsoluteFill>
      )}

      {/* Slot 8: Whips upward from bottom into full-bleed */}
      {localFrame >= 11 && (
        <AbsoluteFill
          style={{
            transform: `translateY(${secondTranslateY.toFixed(2)}%) scale(${secondScale.toFixed(4)}) scaleY(${stretchY.toFixed(3)})`,
            filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
          }}
        >
          <MediaFill rawUrl={secondUrl} alt="Whip In Clip" />
        </AbsoluteFill>
      )}

      {/* Warm Cream-White Beat Flash matching Phase 1 intro flashes */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#F7F5E6",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const FlashDropComposition: React.FC<FlashDropProps> = ({
  photos,
  showOutro = false,
  muteAudio = false,
  outroData,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const transitionType = outroData?.transitionType || "cut";
  const overlapDur =
    showOutro && transitionType !== "cut" ? TRANSITION_FRAMES : 0;
  const outroStartFrame = BASE_DURATION - overlapDur;

  const getRawMediaAt = (index: number): string | null => {
    if (!photos || photos.length === 0) return null;
    return photos[index % photos.length];
  };

  const heroRawUrl = getRawMediaAt(0);

  // Phase 2 Full-Color Hero Rise (f89–f101) & B&W Strip Dissolve (f91–f104)
  const colorRevealTopPct = interpolate(frame, [89, 101], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bwStripsOpacity = interpolate(frame, [91, 104], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const heroHoldScale = interpolate(frame, [89, 120], [1.03, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Outro Transition Calculations
  const outroLocalFrame = frame - outroStartFrame;
  const outroTransitionStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    position: "absolute",
  };

  if (showOutro && outroLocalFrame >= 0 && outroLocalFrame <= overlapDur) {
    if (transitionType === "fade") {
      outroTransitionStyle.opacity = interpolate(
        outroLocalFrame,
        [0, overlapDur],
        [0, 1],
        { extrapolateRight: "clamp" },
      );
    } else if (transitionType === "slice") {
      const progress = interpolate(outroLocalFrame, [0, overlapDur], [0, 150], {
        extrapolateRight: "clamp",
      });
      outroTransitionStyle.clipPath = `polygon(0 0, ${progress}% 0, ${progress - 50}% 100%, 0 100%)`;
    } else if (transitionType === "circle") {
      const radius = interpolate(outroLocalFrame, [0, overlapDur], [0, 150], {
        extrapolateRight: "clamp",
      });
      outroTransitionStyle.clipPath = `circle(${radius}% at 50% 50%)`;
    } else if (transitionType === "slide") {
      const y = interpolate(outroLocalFrame, [0, overlapDur], [100, 0], {
        extrapolateRight: "clamp",
      });
      outroTransitionStyle.transform = `translateY(${y}%)`;
    }
  }

  const activeBwStrips = STRIPS.filter((s) => frame >= s.flipFrame + 2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      <Sequence from={0} durationInFrames={BASE_DURATION}>
        {!muteAudio && (
          <Audio
            src={staticFile("audio/Flash Drop.mp3")}
            volume={(f) =>
              showOutro
                ? interpolate(
                    f,
                    [outroStartFrame, outroStartFrame + TRANSITION_FRAMES],
                    [1, 0],
                    {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    },
                  )
                : 1
            }
          />
        )}

        {/* --- PHASE 2B: FULL-COLOR HERO RISE & HOLD (Frames 89 to 120) --- */}
        <Sequence from={89} durationInFrames={31}>
          <AbsoluteFill
            style={{
              clipPath: `inset(${colorRevealTopPct.toFixed(2)}% 0% 0% 0%)`,
              transform: `scale(${heroHoldScale.toFixed(4)})`,
            }}
          >
            <MediaFill rawUrl={heroRawUrl} alt="Hero Color Reveal" />
          </AbsoluteFill>
        </Sequence>

        {/* --- PHASE 1: 5 STAGGERED VERTICAL COLLAGE STRIPS (Frames 8 to 88) --- */}
        {STRIPS.map((strip) => {
          const flashFrames = strip.hasFlash ? 3 : 0;
          const mediaStart = strip.popFrame + flashFrames;
          const mediaEnd = strip.flipFrame + 2;
          const mediaDuration = Math.max(1, mediaEnd - mediaStart);

          // Exact 9:16 inner box centered inside the narrow strip so videos never pillarbox
          const stripH = (height * strip.heightPct) / 100;
          const inner9x16Width = stripH * (width / height);

          return (
            <React.Fragment key={strip.id}>
              {/* Warm Cream-White Pop-In Flash */}
              {strip.hasFlash && (
                <Sequence from={strip.popFrame} durationInFrames={flashFrames}>
                  <div
                    style={{
                      position: "absolute",
                      left: `${strip.leftPct}%`,
                      width: `${strip.widthPct}%`,
                      top: `${strip.topPct}%`,
                      height: `${strip.heightPct}%`,
                      backgroundColor: "#F7F5E6",
                    }}
                  />
                </Sequence>
              )}

              {/* Strip Preview Media (Unmounts right as it flips to B&W Hero) */}
              <Sequence from={mediaStart} durationInFrames={mediaDuration}>
                <div
                  style={{
                    position: "absolute",
                    left: `${strip.leftPct}%`,
                    width: `${strip.widthPct}%`,
                    top: `${strip.topPct}%`,
                    height: `${strip.heightPct}%`,
                    overflow: "hidden",
                    backgroundColor: "#000000",
                    filter:
                      frame >= strip.flipFrame
                        ? "blur(8px) grayscale(0.7) brightness(1.15)"
                        : undefined,
                    transform:
                      frame >= strip.flipFrame ? "scaleY(1.22)" : undefined,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: "50%",
                      width: `${inner9x16Width}px`,
                      height: `${stripH}px`,
                      transform: "translateX(-50%)",
                    }}
                  >
                    <MediaFill
                      rawUrl={getRawMediaAt(strip.sourceSlotIndex)}
                      alt={`Intro Strip ${strip.id}`}
                    />
                  </div>
                </div>
              </Sequence>
            </React.Fragment>
          );
        })}

        {/* --- PHASE 2A: SINGLE UNIFIED B&W HERO MASKED TO THE 5 STRIPS (Frames 66 to 104) --- */}
        {activeBwStrips.length > 0 && bwStripsOpacity > 0.01 && (
          <Sequence from={66} durationInFrames={38}>
            <svg
              width="0"
              height="0"
              style={{ position: "absolute", pointerEvents: "none" }}
            >
              <defs>
                <clipPath
                  id="flash-drop-bw-strips"
                  clipPathUnits="objectBoundingBox"
                >
                  {activeBwStrips.map((strip) => (
                    <rect
                      key={strip.id}
                      x={strip.leftPct / 100}
                      y={strip.topPct / 100}
                      width={strip.widthPct / 100}
                      height={strip.heightPct / 100}
                    />
                  ))}
                </clipPath>
              </defs>
            </svg>

            <AbsoluteFill
              style={{
                clipPath: "url(#flash-drop-bw-strips)",
                WebkitClipPath: "url(#flash-drop-bw-strips)",
                filter: "grayscale(1) contrast(1.18) brightness(0.96)",
                opacity: bwStripsOpacity,
              }}
            >
              <MediaFill rawUrl={heroRawUrl} alt="Hero B&W Strips" />
            </AbsoluteFill>
          </Sequence>
        )}

        {/* Vertical Motion-Blur Streak Overlays During Each Strip's Flip */}
        {STRIPS.map((strip) => {
          const flipLocal = frame - strip.flipFrame;
          if (flipLocal < 0 || flipLocal > 5) return null;
          const blurOpacity = interpolate(
            flipLocal,
            [0, 2, 5],
            [0.25, 0.75, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          return (
            <div
              key={`blur-${strip.id}`}
              style={{
                position: "absolute",
                left: `${strip.leftPct}%`,
                width: `${strip.widthPct}%`,
                top: `${Math.max(0, strip.topPct - 6)}%`,
                height: `${Math.min(100, strip.heightPct + 12)}%`,
                background:
                  "linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.45) 35%, rgba(220,220,220,0.65) 50%, rgba(255,255,255,0.45) 65%, transparent 100%)",
                filter: "blur(14px)",
                opacity: blurOpacity,
                pointerEvents: "none",
              }}
            />
          );
        })}

        {/* --- PHASE 3A: RAPID MONTAGE CUTS BEFORE WHIP-SLIDE (Frames 120 to 187) --- */}
        {MONTAGE_CUTS_BEFORE_WHIP.map((cut, idx) => (
          <Sequence
            key={`pre-${idx}`}
            from={cut.startFrame}
            durationInFrames={cut.endFrame - cut.startFrame}
          >
            <MontageCutSlide
              rawUrl={getRawMediaAt(cut.mediaIndex)}
              duration={cut.endFrame - cut.startFrame}
              index={cut.mediaIndex}
            />
          </Sequence>
        ))}

        {/* --- PHASE 3B: VERTICAL WHIP-SLIDE + FLASH (Frames 187 to 219) --- */}
        <Sequence from={187} durationInFrames={32}>
          <WhipSlideSequence
            firstUrl={getRawMediaAt(6)}
            secondUrl={getRawMediaAt(7)}
          />
        </Sequence>

        {/* --- PHASE 3C: RAPID MONTAGE CUTS AFTER WHIP-SLIDE (Frames 219 to 397) --- */}
        {MONTAGE_CUTS_AFTER_WHIP.map((cut, idx) => (
          <Sequence
            key={`post-${idx}`}
            from={cut.startFrame}
            durationInFrames={cut.endFrame - cut.startFrame}
          >
            <MontageCutSlide
              rawUrl={getRawMediaAt(cut.mediaIndex)}
              duration={cut.endFrame - cut.startFrame}
              index={cut.mediaIndex}
            />
          </Sequence>
        ))}

        {/* Frames 397–413 stay solid black to match the reference ending */}
      </Sequence>

      {/* --- OUTRO SEQUENCE --- */}
      {showOutro && (
        <>
          {!muteAudio && (
            <Sequence from={outroStartFrame} durationInFrames={OUTRO_DURATION}>
              <Audio
                src={staticFile("audio/whoosh-transition.mp3")}
                volume={0.8}
              />
            </Sequence>
          )}

          <Sequence from={outroStartFrame} durationInFrames={OUTRO_DURATION}>
            <div style={outroTransitionStyle}>
              <OutroCard
                {...(outroData || {
                  logoUrl: null,
                  bgUrl: null,
                  contactText: "",
                  socialHandle: "",
                })}
              />
            </div>
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
