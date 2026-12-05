import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { OutroCard, OutroProps } from "./OutroCard";

export type OutroTransitionType = "cut" | "fade" | "slice" | "circle" | "slide";

export const MARVEL_RUSH_BASE_DURATION = 394; // 13.13s @ 30fps
export const MARVEL_RUSH_OUTRO_DURATION = 150; // 5.0s
const INTRO_DURATION = 159; // 0:00.00 – 0:05.30 (Marvel Studios intro)
const TRANSITION_FRAMES = 25;

export function getMarvelRushTotalFrames(
  showOutro: boolean = false,
  transition: string = "cut",
): number {
  const overlap = showOutro && transition !== "cut" ? TRANSITION_FRAMES : 0;
  return showOutro
    ? MARVEL_RUSH_BASE_DURATION + MARVEL_RUSH_OUTRO_DURATION - overlap
    : MARVEL_RUSH_BASE_DURATION;
}

export interface MarvelRushProps {
  photos?: string[];
  videos?: string[];
  showOutro?: boolean;
  muteAudio?: boolean;
  outroData?: OutroProps & { transitionType?: OutroTransitionType };
}

type CutMotion =
  | "punch-in"
  | "punch-out"
  | "pan-left"
  | "shake"
  | "slow-zoom-out"
  | "slow-zoom-in";

type CutTransition =
  | "cut"
  | "flash"
  | "whip-up"
  | "whip-left"
  | "glitch"
  | "zoom-burst";

interface RushCutSpec {
  startFrame: number;
  endFrame: number;
  slotIndex: number;
  motion: CutMotion;
  transitionIn: CutTransition;
  flashOpacity?: number;
}

const RUSH_CUTS: RushCutSpec[] = [
  {
    startFrame: 159,
    endFrame: 169,
    slotIndex: 0,
    motion: "punch-in",
    transitionIn: "flash",
    flashOpacity: 0.78,
  },
  {
    startFrame: 169,
    endFrame: 183,
    slotIndex: 1,
    motion: "punch-out",
    transitionIn: "cut",
  },
  {
    startFrame: 183,
    endFrame: 198,
    slotIndex: 2,
    motion: "punch-in",
    transitionIn: "whip-up",
  },
  {
    startFrame: 198,
    endFrame: 213,
    slotIndex: 3,
    motion: "pan-left",
    transitionIn: "cut",
  },
  {
    startFrame: 213,
    endFrame: 224,
    slotIndex: 4,
    motion: "punch-in",
    transitionIn: "flash",
    flashOpacity: 0.7,
  },
  {
    startFrame: 224,
    endFrame: 239,
    slotIndex: 5,
    motion: "shake",
    transitionIn: "cut",
  },
  {
    startFrame: 239,
    endFrame: 254,
    slotIndex: 6,
    motion: "punch-out",
    transitionIn: "cut",
  },
  {
    startFrame: 254,
    endFrame: 264,
    slotIndex: 7,
    motion: "punch-in",
    transitionIn: "glitch",
  },
  {
    startFrame: 264,
    endFrame: 279,
    slotIndex: 8,
    motion: "punch-in",
    transitionIn: "flash",
    flashOpacity: 0.72,
  },
  {
    startFrame: 279,
    endFrame: 294,
    slotIndex: 9,
    motion: "slow-zoom-out",
    transitionIn: "cut",
  },
  {
    startFrame: 294,
    endFrame: 309,
    slotIndex: 10,
    motion: "punch-in",
    transitionIn: "whip-left",
  },
  {
    startFrame: 309,
    endFrame: 319,
    slotIndex: 11,
    motion: "punch-out",
    transitionIn: "flash",
    flashOpacity: 0.68,
  },
  {
    startFrame: 319,
    endFrame: 334,
    slotIndex: 12,
    motion: "punch-in",
    transitionIn: "cut",
  },
  {
    startFrame: 334,
    endFrame: 344,
    slotIndex: 13,
    motion: "punch-out",
    transitionIn: "glitch",
  },
  {
    startFrame: 344,
    endFrame: 359,
    slotIndex: 14,
    motion: "shake",
    transitionIn: "flash",
    flashOpacity: 0.78,
  },
  {
    startFrame: 359,
    endFrame: 394,
    slotIndex: 15,
    motion: "slow-zoom-in",
    transitionIn: "zoom-burst",
    flashOpacity: 0.85,
  },
];

function isVideoMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return (
    url.startsWith("data:video/") ||
    url.includes("#video") ||
    /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url)
  );
}

function resolveMediaSrc(src: string | null | undefined): string | null {
  if (!src) return null;
  const cleanUrl = src.replace(/#(video|image)$/, "");
  if (
    cleanUrl.startsWith("http://") ||
    cleanUrl.startsWith("https://") ||
    cleanUrl.startsWith("data:") ||
    cleanUrl.startsWith("blob:")
  ) {
    return cleanUrl;
  }
  return staticFile(
    cleanUrl.startsWith("/") ? cleanUrl.substring(1) : cleanUrl,
  );
}

const MediaFill: React.FC<{
  rawUrl: string | null;
  style?: React.CSSProperties;
  alt?: string;
}> = ({ rawUrl, style, alt = "Media" }) => {
  const safeSrc = resolveMediaSrc(rawUrl);
  if (!safeSrc) return null;

  if (isVideoMediaUrl(rawUrl)) {
    const { objectFit: _ignored, ...videoStyle } = style || {};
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

const RushCutSlide: React.FC<{
  cut: RushCutSpec;
  rawUrl: string | null;
}> = ({ cut, rawUrl }) => {
  const localFrame = useCurrentFrame();
  const duration = Math.max(2, cut.endFrame - cut.startFrame);

  // Motion transform
  let motionTransform = "scale(1.0)";
  if (cut.motion === "punch-in") {
    const s = interpolate(localFrame, [0, 4, duration], [1.14, 1.04, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    motionTransform = `scale(${s.toFixed(4)})`;
  } else if (cut.motion === "punch-out") {
    const s = interpolate(localFrame, [0, 4, duration], [1.0, 1.06, 1.11], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    motionTransform = `scale(${s.toFixed(4)})`;
  } else if (cut.motion === "pan-left") {
    const x = interpolate(localFrame, [0, duration], [3.5, -3.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    motionTransform = `scale(1.1) translateX(${x.toFixed(2)}%)`;
  } else if (cut.motion === "shake") {
    const decay = interpolate(localFrame, [0, 8], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const dx = Math.sin(localFrame * 2.8) * 16 * decay;
    const dy = Math.cos(localFrame * 3.2) * 12 * decay;
    const s = 1.07 + decay * 0.05;
    motionTransform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${s.toFixed(4)})`;
  } else if (cut.motion === "slow-zoom-out") {
    const s = interpolate(localFrame, [0, duration], [1.1, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    motionTransform = `scale(${s.toFixed(4)})`;
  } else if (cut.motion === "slow-zoom-in") {
    const s = interpolate(localFrame, [0, duration], [1.0, 1.1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    motionTransform = `scale(${s.toFixed(4)})`;
  }

  // Entry transition
  let entryTransform = "";
  let entryBlurPx = 0;
  const tDur = Math.min(6, Math.max(3, Math.floor(duration * 0.45)));

  if (cut.transitionIn === "whip-up") {
    const y = interpolate(localFrame, [0, tDur], [26, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    entryTransform = `translateY(${y.toFixed(2)}%)`;
    entryBlurPx = interpolate(localFrame, [0, tDur], [9, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (cut.transitionIn === "whip-left") {
    const x = interpolate(localFrame, [0, tDur], [26, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    entryTransform = `translateX(${x.toFixed(2)}%)`;
    entryBlurPx = interpolate(localFrame, [0, tDur], [9, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (cut.transitionIn === "zoom-burst") {
    const s = interpolate(localFrame, [0, tDur], [1.3, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.exp),
    });
    entryTransform = `scale(${s.toFixed(4)})`;
    entryBlurPx = interpolate(localFrame, [0, tDur], [8, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (cut.transitionIn === "glitch" && localFrame < 4) {
    const gx = localFrame % 2 === 0 ? 14 : -14;
    entryTransform = `translateX(${gx}px) skewX(${gx * 0.25}deg)`;
  }

  const peakFlash = cut.flashOpacity ?? 0;
  const flashOpacity =
    peakFlash > 0
      ? interpolate(localFrame, [0, 1, 5], [peakFlash, peakFlash * 0.7, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000000" }}>
      <AbsoluteFill
        style={{
          transform: `${entryTransform} ${motionTransform}`.trim(),
          filter:
            entryBlurPx > 0.2 ? `blur(${entryBlurPx.toFixed(1)}px)` : undefined,
        }}
      >
        <MediaFill rawUrl={rawUrl} alt={`Beat Cut ${cut.slotIndex + 1}`} />
      </AbsoluteFill>

      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOpacity,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const MarvelRushComposition: React.FC<MarvelRushProps> = ({
  photos,
  videos,
  showOutro = false,
  muteAudio = false,
  outroData,
}) => {
  const frame = useCurrentFrame();
  const mediaList = (photos && photos.length > 0 ? photos : videos) || [];

  const getSlotUrl = (index: number): string | null => {
    if (mediaList.length === 0) return null;
    return mediaList[index % mediaList.length] ?? null;
  };

  const transitionType = outroData?.transitionType || "cut";
  const overlapDur =
    showOutro && transitionType !== "cut" ? TRANSITION_FRAMES : 0;
  const outroStartFrame = MARVEL_RUSH_BASE_DURATION - overlapDur;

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

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      <Sequence from={0} durationInFrames={MARVEL_RUSH_BASE_DURATION}>
        {!muteAudio && (
          <Audio
            src={staticFile("audio/Marvel Rush.mp3")}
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

        {/* Fixed Marvel Studios Intro (0:00.00 – 0:05.30 / f0 – f159) */}
        <Sequence from={0} durationInFrames={INTRO_DURATION}>
          <Video
            src={staticFile("defaults/marvel-rush/intro.mp4")}
            muted
            objectFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </Sequence>

        {/* 16 Rapid Beat-Synced Cuts (0:05.30 – 0:13.13 / f159 – f394) */}
        {RUSH_CUTS.map((cut, idx) => (
          <Sequence
            key={`rush-cut-${idx}`}
            from={cut.startFrame}
            durationInFrames={cut.endFrame - cut.startFrame}
          >
            <RushCutSlide cut={cut} rawUrl={getSlotUrl(cut.slotIndex)} />
          </Sequence>
        ))}
      </Sequence>

      {showOutro && (
        <>
          {!muteAudio && (
            <Sequence
              from={outroStartFrame}
              durationInFrames={MARVEL_RUSH_OUTRO_DURATION}
            >
              <Audio
                src={staticFile("audio/whoosh-transition.mp3")}
                volume={0.8}
              />
            </Sequence>
          )}

          <Sequence
            from={outroStartFrame}
            durationInFrames={MARVEL_RUSH_OUTRO_DURATION}
          >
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
