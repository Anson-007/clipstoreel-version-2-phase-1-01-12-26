import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { OutroCard, OutroProps } from "./OutroCard";
import type {
  BeatCutSpec,
  BeatFilterType,
  BeatMotionType,
  BeatSyncPresetSpec,
  BeatTextOverlaySpec,
} from "./beatSyncTypes";

export type OutroTransitionType = "cut" | "fade" | "slice" | "circle" | "slide";

export const BEAT_SYNC_OUTRO_DURATION = 150; // 5.0s @ 30fps
const OUTRO_TRANSITION_FRAMES = 25;

export function getBeatSyncTotalFrames(
  baseDurationFrames: number,
  showOutro: boolean = false,
  transition: string = "cut",
): number {
  const overlap =
    showOutro && transition !== "cut" ? OUTRO_TRANSITION_FRAMES : 0;
  return showOutro
    ? baseDurationFrames + BEAT_SYNC_OUTRO_DURATION - overlap
    : baseDurationFrames;
}

export interface BeatSyncRuntimeProps {
  photos?: string[];
  videos?: string[];
  showOutro?: boolean;
  muteAudio?: boolean;
  outroData?: OutroProps & { transitionType?: OutroTransitionType };
  [key: string]: unknown;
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

const MediaSurface: React.FC<{
  rawUrl: string | null;
  style?: React.CSSProperties;
  alt?: string;
}> = ({ rawUrl, style, alt = "Slide" }) => {
  const safeSrc = resolveMediaSrc(rawUrl);
  if (!safeSrc) return null;

  if (isVideoMediaUrl(rawUrl)) {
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

function resolveFilterCss(
  filterType: BeatFilterType | undefined,
  localFrame: number,
  duration: number,
): string | undefined {
  switch (filterType) {
    case "bw":
      return "grayscale(1) contrast(1.16) brightness(0.96)";
    case "bw-to-color": {
      const snapFrame = Math.max(2, Math.min(8, Math.floor(duration * 0.35)));
      const gray = interpolate(
        localFrame,
        [0, snapFrame, snapFrame + 2],
        [1, 1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      );
      return gray > 0.01
        ? `grayscale(${gray.toFixed(2)}) contrast(${(1 + gray * 0.16).toFixed(2)})`
        : "contrast(1.06) saturate(1.12)";
    }
    case "emerald-aura":
      return "contrast(1.14) saturate(1.12) brightness(0.96)";
    case "crimson-noir":
      return "contrast(1.2) saturate(0.92) brightness(0.92)";
    case "warm-film":
      return "sepia(0.22) contrast(1.08) saturate(1.15)";
    case "golden-glow":
      return "sepia(0.16) brightness(1.06) contrast(1.05) saturate(1.22)";
    case "cyber-tint":
      return "contrast(1.16) saturate(1.28) hue-rotate(-8deg)";
    default:
      return undefined;
  }
}

function computeMotionTransform(
  motion: BeatMotionType | undefined,
  localFrame: number,
  duration: number,
): string {
  const safeDur = Math.max(2, duration);
  switch (motion) {
    case "punch-in": {
      const s = interpolate(localFrame, [0, 4, safeDur], [1.14, 1.04, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
      return `scale(${s.toFixed(4)})`;
    }
    case "punch-out": {
      const s = interpolate(localFrame, [0, 4, safeDur], [1.0, 1.07, 1.12], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
      return `scale(${s.toFixed(4)})`;
    }
    case "slow-zoom-in": {
      const s = interpolate(localFrame, [0, safeDur], [1.0, 1.1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return `scale(${s.toFixed(4)})`;
    }
    case "slow-zoom-out": {
      const s = interpolate(localFrame, [0, safeDur], [1.11, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return `scale(${s.toFixed(4)})`;
    }
    case "pan-left": {
      const x = interpolate(localFrame, [0, safeDur], [3.5, -3.5], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return `scale(1.1) translateX(${x.toFixed(2)}%)`;
    }
    case "pan-right": {
      const x = interpolate(localFrame, [0, safeDur], [-3.5, 3.5], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return `scale(1.1) translateX(${x.toFixed(2)}%)`;
    }
    case "tilt-up": {
      const y = interpolate(localFrame, [0, safeDur], [3.5, -3.5], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return `scale(1.1) translateY(${y.toFixed(2)}%)`;
    }
    case "shake": {
      const decay = interpolate(localFrame, [0, 8], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const dx = Math.sin(localFrame * 2.7) * 18 * decay;
      const dy = Math.cos(localFrame * 3.1) * 14 * decay;
      const s = 1.07 + decay * 0.05;
      return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${s.toFixed(4)})`;
    }
    case "pendulum": {
      const angle = Math.sin((localFrame / safeDur) * Math.PI) * 2.2;
      return `scale(1.09) rotate(${angle.toFixed(2)}deg)`;
    }
    case "static":
    default:
      return "scale(1.0)";
  }
}

const BeatCutLayer: React.FC<{
  cut: BeatCutSpec;
  mediaList: string[];
  defaultFlashColor: string;
}> = ({ cut, mediaList, defaultFlashColor }) => {
  const localFrame = useCurrentFrame();
  const duration = Math.max(1, cut.endFrame - cut.startFrame);

  const getSlotUrl = (index: number): string | null => {
    if (!mediaList || mediaList.length === 0) return null;
    const safeIdx =
      ((index % mediaList.length) + mediaList.length) % mediaList.length;
    return mediaList[safeIdx] ?? null;
  };

  const primaryUrl = getSlotUrl(cut.slotIndex);
  const motionTransform = computeMotionTransform(
    cut.motion,
    localFrame,
    duration,
  );
  const filterCss = resolveFilterCss(cut.filter, localFrame, duration);

  let entryTransform = "";
  let entryOpacity = 1;
  let entryBlurPx = 0;

  const tDur = Math.min(7, Math.max(3, Math.floor(duration * 0.45)));
  const tIn = cut.transitionIn || "cut";

  if (tIn === "fade") {
    entryOpacity = interpolate(localFrame, [0, tDur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (tIn === "whip-up") {
    const y = interpolate(localFrame, [0, tDur], [28, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    entryTransform = `translateY(${y.toFixed(2)}%)`;
    entryBlurPx = interpolate(localFrame, [0, tDur], [10, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (tIn === "whip-down") {
    const y = interpolate(localFrame, [0, tDur], [-28, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    entryTransform = `translateY(${y.toFixed(2)}%)`;
    entryBlurPx = interpolate(localFrame, [0, tDur], [10, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (tIn === "whip-left") {
    const x = interpolate(localFrame, [0, tDur], [28, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    entryTransform = `translateX(${x.toFixed(2)}%)`;
    entryBlurPx = interpolate(localFrame, [0, tDur], [10, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (tIn === "whip-right") {
    const x = interpolate(localFrame, [0, tDur], [-28, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    entryTransform = `translateX(${x.toFixed(2)}%)`;
    entryBlurPx = interpolate(localFrame, [0, tDur], [10, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (tIn === "zoom-burst") {
    const s = interpolate(localFrame, [0, tDur], [1.32, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.exp),
    });
    entryTransform = `scale(${s.toFixed(4)})`;
    entryBlurPx = interpolate(localFrame, [0, tDur], [8, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (tIn === "glitch" && localFrame < 4) {
    const gx = localFrame % 2 === 0 ? 14 : -14;
    entryTransform = `translateX(${gx}px) skewX(${gx * 0.25}deg)`;
  }

  const peakFlash =
    typeof cut.flashOpacity === "number"
      ? cut.flashOpacity
      : tIn === "flash"
        ? 0.72
        : 0;
  const flashOpacity =
    peakFlash > 0
      ? interpolate(localFrame, [0, 1, 5], [peakFlash, peakFlash * 0.75, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const combinedFilter = [
    filterCss,
    entryBlurPx > 0.2 ? `blur(${entryBlurPx.toFixed(1)}px)` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const layout = cut.layout || "full";

  const renderMediaContent = () => {
    if (layout === "vertical-2") {
      const secondUrl = getSlotUrl(
        cut.extraSlotIndices?.[0] ?? cut.slotIndex + 1,
      );
      return (
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            gap: 6,
            backgroundColor: "#000",
          }}
        >
          <div style={{ flex: 1, height: "100%", overflow: "hidden" }}>
            <MediaSurface rawUrl={primaryUrl} alt="Split Left" />
          </div>
          <div style={{ flex: 1, height: "100%", overflow: "hidden" }}>
            <MediaSurface rawUrl={secondUrl} alt="Split Right" />
          </div>
        </div>
      );
    }

    if (layout === "vertical-3") {
      const secondUrl = getSlotUrl(
        cut.extraSlotIndices?.[0] ?? cut.slotIndex + 1,
      );
      const thirdUrl = getSlotUrl(
        cut.extraSlotIndices?.[1] ?? cut.slotIndex + 2,
      );
      return (
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            gap: 6,
            backgroundColor: "#000",
          }}
        >
          <div style={{ flex: 1, height: "100%", overflow: "hidden" }}>
            <MediaSurface rawUrl={primaryUrl} alt="Strip 1" />
          </div>
          <div style={{ flex: 1, height: "100%", overflow: "hidden" }}>
            <MediaSurface rawUrl={secondUrl} alt="Strip 2" />
          </div>
          <div style={{ flex: 1, height: "100%", overflow: "hidden" }}>
            <MediaSurface rawUrl={thirdUrl} alt="Strip 3" />
          </div>
        </div>
      );
    }

    if (layout === "horizontal-2") {
      const secondUrl = getSlotUrl(
        cut.extraSlotIndices?.[0] ?? cut.slotIndex + 1,
      );
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "100%",
            gap: 6,
            backgroundColor: "#000",
          }}
        >
          <div style={{ flex: 1, width: "100%", overflow: "hidden" }}>
            <MediaSurface rawUrl={primaryUrl} alt="Split Top" />
          </div>
          <div style={{ flex: 1, width: "100%", overflow: "hidden" }}>
            <MediaSurface rawUrl={secondUrl} alt="Split Bottom" />
          </div>
        </div>
      );
    }

    if (layout === "framed-card") {
      return (
        <AbsoluteFill style={{ backgroundColor: "#05070C" }}>
          <AbsoluteFill
            style={{
              filter: "blur(32px) brightness(0.45)",
              transform: "scale(1.15)",
            }}
          >
            <MediaSurface rawUrl={primaryUrl} alt="Backdrop" />
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              padding: "110px 72px",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 36,
                overflow: "hidden",
                border: `3px solid ${cut.auraColor || "rgba(255,255,255,0.35)"}`,
                boxShadow: `0 30px 90px rgba(0,0,0,0.75), 0 0 60px ${cut.auraColor || "rgba(255,255,255,0.18)"}`,
              }}
            >
              <MediaSurface rawUrl={primaryUrl} alt="Framed Card" />
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }

    return (
      <MediaSurface rawUrl={primaryUrl} alt={`Cut ${cut.slotIndex + 1}`} />
    );
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: entryOpacity }}>
      <AbsoluteFill
        style={{
          transform: `${entryTransform} ${motionTransform}`.trim(),
          filter: combinedFilter || undefined,
        }}
      >
        {renderMediaContent()}
      </AbsoluteFill>

      {cut.filter === "emerald-aura" && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(16,185,129,0.06) 35%, rgba(6,78,59,0.52) 100%)",
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}

      {cut.filter === "crimson-noir" && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(220,38,38,0.08) 30%, rgba(69,10,10,0.55) 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      {cut.auraColor && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 50%, transparent 45%, ${cut.auraColor}55 100%)`,
            pointerEvents: "none",
          }}
        />
      )}

      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: cut.flashColor || defaultFlashColor,
            opacity: flashOpacity,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const BeatTextOverlayLayer: React.FC<{
  overlay: BeatTextOverlaySpec;
  runtimeProps: BeatSyncRuntimeProps;
}> = ({ overlay, runtimeProps }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = Math.max(1, overlay.endFrame - overlay.startFrame);

  const mainText =
    overlay.textKey && typeof runtimeProps[overlay.textKey] === "string"
      ? (runtimeProps[overlay.textKey] as string).trim()
      : overlay.defaultText;

  const subText =
    overlay.subTextKey && typeof runtimeProps[overlay.subTextKey] === "string"
      ? (runtimeProps[overlay.subTextKey] as string).trim()
      : overlay.defaultSubText || "";

  if (!mainText && !subText) return null;

  const accent = overlay.accentColor || "#10B981";
  const enterProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 210, mass: 0.7 },
  });
  const exitOpacity = interpolate(
    localFrame,
    [Math.max(0, duration - 6), duration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const justifyContent =
    overlay.positionY === "top"
      ? "flex-start"
      : overlay.positionY === "bottom"
        ? "flex-end"
        : "center";

  const paddingStyle: React.CSSProperties =
    overlay.positionY === "top"
      ? { paddingTop: 220, paddingLeft: 64, paddingRight: 64 }
      : overlay.positionY === "bottom"
        ? { paddingBottom: 290, paddingLeft: 64, paddingRight: 64 }
        : { padding: "0 64px" };

  const styleType = overlay.style || "cinematic-title";
  const scale =
    styleType === "impact-slam"
      ? interpolate(enterProgress, [0, 1], [1.55, 1])
      : interpolate(enterProgress, [0, 1], [0.88, 1]);
  const translateY = interpolate(enterProgress, [0, 1], [34, 0]);

  return (
    <AbsoluteFill
      style={{
        justifyContent,
        alignItems: "center",
        pointerEvents: "none",
        opacity: exitOpacity,
        ...paddingStyle,
      }}
    >
      <div
        style={{
          transform: `translateY(${translateY.toFixed(1)}px) scale(${scale.toFixed(4)})`,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        {styleType === "minimal-pill" ? (
          <div
            style={{
              padding: "18px 42px",
              borderRadius: 999,
              backgroundColor: "rgba(9, 13, 22, 0.78)",
              border: `2px solid ${accent}`,
              boxShadow: `0 0 40px ${accent}66`,
              color: "#FFFFFF",
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {mainText}
          </div>
        ) : styleType === "lower-third" ? (
          <div
            style={{
              padding: "22px 38px",
              borderRadius: 24,
              backgroundColor: "rgba(5, 8, 16, 0.72)",
              borderLeft: `8px solid ${accent}`,
              backdropFilter: "blur(10px)",
              textAlign: "left",
            }}
          >
            <div
              style={{
                color: "#FFFFFF",
                fontSize: 52,
                fontWeight: 900,
                letterSpacing: "-0.02em",
                lineHeight: 1.08,
              }}
            >
              {mainText}
            </div>
            {subText && (
              <div
                style={{
                  color: accent,
                  fontSize: 28,
                  fontWeight: 700,
                  marginTop: 8,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                {subText}
              </div>
            )}
          </div>
        ) : (
          <>
            <div
              style={{
                color: "#FFFFFF",
                fontSize: styleType === "impact-slam" ? 96 : 82,
                fontWeight: 900,
                letterSpacing:
                  styleType === "glitch-banner" ? "0.06em" : "-0.02em",
                lineHeight: 1.02,
                textTransform: "uppercase",
                textShadow:
                  styleType === "glitch-banner"
                    ? `-5px 0 ${accent}, 5px 0 #EC4899, 0 12px 36px rgba(0,0,0,0.85)`
                    : `0 0 38px ${accent}99, 0 12px 34px rgba(0,0,0,0.85)`,
              }}
            >
              {mainText}
            </div>
            {subText && (
              <div
                style={{
                  padding: "10px 28px",
                  borderRadius: 999,
                  backgroundColor: `${accent}26`,
                  border: `2px solid ${accent}aa`,
                  color: "#FFFFFF",
                  fontSize: 30,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  textShadow: "0 4px 16px rgba(0,0,0,0.7)",
                }}
              >
                {subText}
              </div>
            )}
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

export function createBeatSyncComponent(
  spec: BeatSyncPresetSpec,
): React.FC<BeatSyncRuntimeProps> {
  const BeatSyncPresetComponent: React.FC<BeatSyncRuntimeProps> = (props) => {
    const {
      photos,
      videos,
      showOutro = false,
      muteAudio = false,
      outroData,
    } = props;

    const frame = useCurrentFrame();
    const mediaList = (photos && photos.length > 0 ? photos : videos) || [];

    const transitionType = outroData?.transitionType || "cut";
    const overlapDur =
      showOutro && transitionType !== "cut" ? OUTRO_TRANSITION_FRAMES : 0;
    const outroStartFrame = spec.baseDurationFrames - overlapDur;

    const audioResolvedSrc = resolveMediaSrc(spec.audioSrc);
    const defaultFlashColor = spec.defaultFlashColor || "#FFFFFF";

    const endFadeFrames = spec.endFadeOutFrames ?? 0;
    const endFadeOpacity =
      endFadeFrames > 0 && !showOutro
        ? interpolate(
            frame,
            [spec.baseDurationFrames - endFadeFrames, spec.baseDurationFrames],
            [1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )
        : 1;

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
        const progress = interpolate(
          outroLocalFrame,
          [0, overlapDur],
          [0, 150],
          { extrapolateRight: "clamp" },
        );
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
      <AbsoluteFill
        style={{
          backgroundColor: spec.backgroundColor || "#000000",
          overflow: "hidden",
        }}
      >
        <Sequence from={0} durationInFrames={spec.baseDurationFrames}>
          {!muteAudio && audioResolvedSrc && (
            <Audio
              src={audioResolvedSrc}
              volume={(f) =>
                showOutro
                  ? interpolate(
                      f,
                      [
                        outroStartFrame,
                        outroStartFrame + OUTRO_TRANSITION_FRAMES,
                      ],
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

          <AbsoluteFill style={{ opacity: endFadeOpacity }}>
            {spec.cuts.map((cut, idx) => {
              const duration = Math.max(1, cut.endFrame - cut.startFrame);
              return (
                <Sequence
                  key={`cut-${idx}`}
                  from={cut.startFrame}
                  durationInFrames={duration}
                >
                  <BeatCutLayer
                    cut={cut}
                    mediaList={mediaList}
                    defaultFlashColor={defaultFlashColor}
                  />
                </Sequence>
              );
            })}

            {spec.themeAuraColor && (spec.themeAuraOpacity ?? 0.35) > 0 && (
              <AbsoluteFill
                style={{
                  background: `radial-gradient(circle at 50% 45%, transparent 48%, ${spec.themeAuraColor} 120%)`,
                  opacity: spec.themeAuraOpacity ?? 0.35,
                  pointerEvents: "none",
                }}
              />
            )}

            {spec.scanlines && (
              <AbsoluteFill
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, transparent 2px, transparent 6px)",
                  pointerEvents: "none",
                }}
              />
            )}

            {(spec.textOverlays || []).map((overlay) => {
              const duration = Math.max(
                1,
                overlay.endFrame - overlay.startFrame,
              );
              return (
                <Sequence
                  key={overlay.id}
                  from={overlay.startFrame}
                  durationInFrames={duration}
                >
                  <BeatTextOverlayLayer
                    overlay={overlay}
                    runtimeProps={props}
                  />
                </Sequence>
              );
            })}
          </AbsoluteFill>
        </Sequence>

        {showOutro && (
          <>
            {!muteAudio && (
              <Sequence
                from={outroStartFrame}
                durationInFrames={BEAT_SYNC_OUTRO_DURATION}
              >
                <Audio
                  src={staticFile("audio/whoosh-transition.mp3")}
                  volume={0.8}
                />
              </Sequence>
            )}

            <Sequence
              from={outroStartFrame}
              durationInFrames={BEAT_SYNC_OUTRO_DURATION}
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

  BeatSyncPresetComponent.displayName = `BeatSync(${spec.compositionId})`;
  return BeatSyncPresetComponent;
}
