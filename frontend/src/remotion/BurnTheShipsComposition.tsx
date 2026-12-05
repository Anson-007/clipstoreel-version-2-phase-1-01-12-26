import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { OutroCard, OutroProps } from "./OutroCard";

export type OutroTransitionType = "cut" | "fade" | "slice" | "circle" | "slide";

export const BURN_THE_SHIPS_BASE_DURATION = 658; // 21.93s @ 30fps
export const BURN_THE_SHIPS_OUTRO_DURATION = 150; // 5.0s
const TRANSITION_FRAMES = 25;

export function getBurnTheShipsTotalFrames(
  showOutro: boolean = false,
  transition: string = "cut",
): number {
  const overlap = showOutro && transition !== "cut" ? TRANSITION_FRAMES : 0;
  return showOutro
    ? BURN_THE_SHIPS_BASE_DURATION + BURN_THE_SHIPS_OUTRO_DURATION - overlap
    : BURN_THE_SHIPS_BASE_DURATION;
}

export interface BurnTheShipsProps {
  photos?: string[];
  videos?: string[];
  showOutro?: boolean;
  muteAudio?: boolean;
  outroData?: OutroProps & { transitionType?: OutroTransitionType };
  introLine?: string;
  word1?: string;
  word2?: string;
  word3?: string;
}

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

// Exact piano-synced word-by-word serif intro on pure black (f0 – f160)
const DEFAULT_WORD_STARTS = [0, 27, 45, 69, 90];

const WordByWordIntro: React.FC<{ sentence: string }> = ({ sentence }) => {
  const frame = useCurrentFrame(); // 0 – 160
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const starts =
    words.length === 5
      ? DEFAULT_WORD_STARTS
      : words.map((_, i) => Math.round((i / words.length) * 105));

  let activeIdx = 0;
  for (let i = 0; i < starts.length; i++) {
    if (frame >= starts[i]) activeIdx = i;
  }

  const wordStart = starts[activeIdx];
  const isLast = activeIdx === words.length - 1;
  const nextStart = isLast ? 160 : starts[activeIdx + 1];

  const fadeIn = interpolate(frame, [wordStart, wordStart + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fadeOut = isLast
    ? interpolate(frame, [144, 160], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(frame, [nextStart - 3, nextStart], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 80px",
      }}
    >
      <div
        style={{
          opacity,
          color: "#FFFFFF",
          fontFamily: 'Georgia, "Times New Roman", Times, serif',
          fontSize: 74,
          fontWeight: 400,
          letterSpacing: "0.03em",
          textAlign: "center",
          textShadow:
            "0 0 26px rgba(255, 255, 255, 0.55), 0 0 60px rgba(255, 255, 255, 0.2)",
        }}
      >
        {words[activeIdx]}
      </div>
    </AbsoluteFill>
  );
};

// Middle Hero (f160 – f402): Slot 1 fade-in/out + cumulative horizontal "BURN   THE   SHIPS"
const BurnTheShipsHero: React.FC<{
  rawUrl: string | null;
  word1: string;
  word2: string;
  word3: string;
}> = ({ rawUrl, word1, word2, word3 }) => {
  const localFrame = useCurrentFrame(); // 0 = f160 (5.33s), 242 = f402 (13.40s)

  const clipFadeIn = interpolate(localFrame, [0, 21], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clipFadeOut = interpolate(localFrame, [224, 242], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clipOpacity = Math.min(clipFadeIn, clipFadeOut);

  const scale = interpolate(localFrame, [0, 242], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Cumulative word reveals: 5.3s (local 0), 7.8s (local 74), 10.8s (local 164)
  const w1Opacity = interpolate(localFrame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const w2Opacity = interpolate(localFrame, [74, 88], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const w3Opacity = interpolate(localFrame, [164, 178], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const wordStyle: React.CSSProperties = {
    color: "#FFFFFF",
    fontFamily: 'Georgia, "Times New Roman", Times, serif',
    fontSize: 64,
    fontWeight: 500,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    textShadow:
      "0 0 24px rgba(255, 255, 255, 0.5), 0 4px 20px rgba(0, 0, 0, 0.85)",
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", opacity: clipOpacity }}>
      <AbsoluteFill style={{ transform: `scale(${scale.toFixed(4)})` }}>
        <MediaFill rawUrl={rawUrl} alt="Burn The Ships Hero" />
      </AbsoluteFill>

      {/* Subtle dark vignette for crisp serif legibility */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.18) 20%, rgba(0,0,0,0.68) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Cumulative Horizontal 3-Word Serif Reveal */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 56px",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 44,
            flexWrap: "wrap",
          }}
        >
          <span style={{ ...wordStyle, opacity: w1Opacity }}>{word1}</span>
          <span style={{ ...wordStyle, opacity: w2Opacity }}>{word2}</span>
          <span style={{ ...wordStyle, opacity: w3Opacity }}>{word3}</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Clock-Tick Ending (f441 – f627): Clean cut in, calm drift, hard cut to black at f627
const ClockTickEnding: React.FC<{ rawUrl: string | null }> = ({ rawUrl }) => {
  const localFrame = useCurrentFrame(); // 0 = f441 (14.7s), 186 = f627 (20.9s)
  const scale = interpolate(localFrame, [0, 186], [1.0, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${scale.toFixed(4)})` }}>
        <MediaFill rawUrl={rawUrl} alt="Clock Tick Finale" />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,0.5) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const BurnTheShipsComposition: React.FC<BurnTheShipsProps> = ({
  photos,
  videos,
  showOutro = false,
  muteAudio = false,
  outroData,
  introLine = "If You Are So Sure",
  word1 = "BURN",
  word2 = "THE",
  word3 = "SHIPS",
}) => {
  const frame = useCurrentFrame();
  const mediaList = (photos && photos.length > 0 ? photos : videos) || [];
  const slot1Url = mediaList[0] ?? null;
  const slot2Url = mediaList[1] ?? mediaList[0] ?? null;

  const transitionType = outroData?.transitionType || "cut";
  const overlapDur =
    showOutro && transitionType !== "cut" ? TRANSITION_FRAMES : 0;
  const outroStartFrame = BURN_THE_SHIPS_BASE_DURATION - overlapDur;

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
      <Sequence from={0} durationInFrames={BURN_THE_SHIPS_BASE_DURATION}>
        {!muteAudio && (
          <Audio
            src={staticFile("audio/Burn The Ships.mp3")}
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

        {/* 0:00.0 – 0:05.3 | Pure black + word-by-word serif intro */}
        <Sequence from={0} durationInFrames={160}>
          <WordByWordIntro sentence={introLine || "If You Are So Sure"} />
        </Sequence>

        {/* 0:05.3 – 0:13.4 | Slot 1 + cumulative "BURN   THE   SHIPS" */}
        <Sequence from={160} durationInFrames={242}>
          <BurnTheShipsHero
            rawUrl={slot1Url}
            word1={word1 || "BURN"}
            word2={word2 || "THE"}
            word3={word3 || "SHIPS"}
          />
        </Sequence>

        {/* 0:13.4 – 0:14.7 (f402 – f441) | Pure black tension hold */}

        {/* 0:14.7 – 0:20.9 | Slot 2 clock-tick ending */}
        <Sequence from={441} durationInFrames={186}>
          <ClockTickEnding rawUrl={slot2Url} />
        </Sequence>

        {/* 0:20.9 – 0:21.9 (f627 – f658) | Hard cut to black tail */}
      </Sequence>

      {showOutro && (
        <>
          {!muteAudio && (
            <Sequence
              from={outroStartFrame}
              durationInFrames={BURN_THE_SHIPS_OUTRO_DURATION}
            >
              <Audio
                src={staticFile("audio/whoosh-transition.mp3")}
                volume={0.8}
              />
            </Sequence>
          )}

          <Sequence
            from={outroStartFrame}
            durationInFrames={BURN_THE_SHIPS_OUTRO_DURATION}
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
