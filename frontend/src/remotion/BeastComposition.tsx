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

interface BeastProps {
  photos: string[]; // Accepts 12 Video URLs and/or Photo URLs
  titleLine1?: string;
  titleLine2?: string;
  titleLine3?: string;
  showOutro?: boolean;
  muteAudio?: boolean;
  outroData?: OutroProps & { transitionType?: OutroTransitionType };
}

interface BwToColorBeatSpec {
  startFrame: number;
  snapFrame: number;
  endFrame: number;
  mediaIndex: number;
}

// Phase 2: 8 Full-Screen Clips (Slots 5–12) with B&W -> Hard Color Snap on the Beat
const BW_TO_COLOR_CLIPS: BwToColorBeatSpec[] = [
  { startFrame: 158, snapFrame: 178, endFrame: 198, mediaIndex: 4 }, // Slot 5:  5.27s -> snap 5.93s
  { startFrame: 198, snapFrame: 217, endFrame: 236, mediaIndex: 5 }, // Slot 6:  6.60s -> snap 7.23s
  { startFrame: 236, snapFrame: 255, endFrame: 275, mediaIndex: 6 }, // Slot 7:  7.87s -> snap 8.50s
  { startFrame: 275, snapFrame: 295, endFrame: 314, mediaIndex: 7 }, // Slot 8:  9.17s -> snap 9.83s
  { startFrame: 314, snapFrame: 333, endFrame: 353, mediaIndex: 8 }, // Slot 9:  10.47s -> snap 11.10s
  { startFrame: 353, snapFrame: 372, endFrame: 389, mediaIndex: 9 }, // Slot 10: 11.77s -> snap 12.40s
  { startFrame: 389, snapFrame: 407, endFrame: 425, mediaIndex: 10 }, // Slot 11: 12.97s -> snap 13.57s
  { startFrame: 425, snapFrame: 444, endFrame: 481, mediaIndex: 11 }, // Slot 12: 14.17s -> snap 14.80s (Finale)
];

export const BASE_DURATION = 481; // 16.04s @ 30 FPS
export const OUTRO_DURATION = 150; // 5.0s
const TRANSITION_FRAMES = 25;

export const getBeastTotalFrames = (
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

  const baseStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    ...style,
  };

  if (isVideo) {
    return <Video src={safeSrc} muted style={baseStyle} />;
  }

  return <img src={safeSrc} alt={alt} style={baseStyle} />;
};

const BwToColorBeatSlide: React.FC<{
  rawUrl: string | null;
  spec: BwToColorBeatSpec;
  index: number;
}> = ({ rawUrl, spec, index }) => {
  const globalFrame = useCurrentFrame(); // Because Sequence doesn't shift if we compute relative, wait: Sequence shifts useCurrentFrame to 0!
  const localFrame = globalFrame;
  const duration = spec.endFrame - spec.startFrame;
  const snapLocal = spec.snapFrame - spec.startFrame;
  const isColor = localFrame >= snapLocal;

  // Subtle drift in B&W + crisp micro-punch on the hard color snap
  const bwScale = interpolate(localFrame, [0, snapLocal], [1.0, 1.025], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const colorScale = interpolate(
    localFrame,
    [snapLocal, snapLocal + 3, duration],
    [1.06, 1.03, 1.0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const scale = isColor ? colorScale : bwScale;

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale.toFixed(4)})`,
        filter: isColor
          ? "grayscale(0) saturate(1.14) contrast(1.05)"
          : "grayscale(1) contrast(1.14) brightness(0.96)",
      }}
    >
      <MediaFill rawUrl={rawUrl} alt={`Beat Clip ${index + 1}`} />
    </AbsoluteFill>
  );
};

export const BeastComposition: React.FC<BeastProps> = ({
  photos,
  titleLine1 = "Life",
  titleLine2 = "Is",
  titleLine3 = "Color",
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

  // --- PHASE 1: 3-STRIP HORIZONTAL SLIDE-INS (Frames 6 to 123) ---
  // Strip 1 (Middle): slides in from right (f6 -> f18)
  const midSlideX = interpolate(frame, [6, 18], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Strip 2 (Bottom): slides up from bottom (f30 -> f38)
  const botSlideY = interpolate(frame, [30, 38], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Strip 3 (Top): slides down from top (f48 -> f56)
  const topSlideY = interpolate(frame, [48, 56], [-100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Simultaneous hard snap from B&W to Full Color at f66 (2.20s)
  const isIntroColor = frame >= 66;
  const introSnapPunch = isIntroColor
    ? interpolate(frame, [66, 70, 123], [1.035, 1.015, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1.0;

  // --- KINETIC 3-WORD TITLE OVERLAY (f66 to f158) ---
  const showWord1 = frame >= 66 && frame < 158;
  const showWord2 = frame >= 84 && frame < 158;
  const showWord3 = frame >= 105 && frame < 158;

  const word1Scale = interpolate(frame, [66, 70], [0.82, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const word2Scale = interpolate(frame, [84, 88], [0.82, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const word3Scale = interpolate(frame, [105, 109], [0.82, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slot 4 full-screen punch during title hold (f123 to f158)
  const slot4Scale = interpolate(frame, [123, 127, 158], [1.05, 1.025, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth fade-out at end of Finale (f468 -> f481)
  const endFadeOut = interpolate(
    frame,
    [BASE_DURATION - 13, BASE_DURATION],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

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

  const stripHeightPx = height / 3;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      <Sequence from={0} durationInFrames={BASE_DURATION}>
        {!muteAudio && (
          <Audio
            src={staticFile("audio/Beast.mp3")}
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

        <AbsoluteFill style={{ opacity: endFadeOut }}>
          {/* --- PHASE 1A: 3-STRIP HORIZONTAL COLLAGE (Frames 6 to 123) --- */}
          <Sequence from={6} durationInFrames={117}>
            <AbsoluteFill
              style={{
                filter: isIntroColor
                  ? "grayscale(0) saturate(1.14) contrast(1.05)"
                  : "grayscale(1) contrast(1.14) brightness(0.96)",
                transform: `scale(${introSnapPunch.toFixed(4)})`,
              }}
            >
              {/* Strip 3 (Top Band: 0% -> 33.34%, slides down at f48) */}
              {frame >= 48 && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "33.4%",
                    overflow: "hidden",
                    transform: `translateY(${topSlideY.toFixed(2)}%)`,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: 0,
                      width: `${width}px`,
                      height: `${height}px`,
                      transform: "translateY(-50%)",
                    }}
                  >
                    <MediaFill rawUrl={getRawMediaAt(2)} alt="Top Strip" />
                  </div>
                </div>
              )}

              {/* Strip 1 (Middle Band: 33.33% -> 66.67%, slides from right at f6) */}
              <div
                style={{
                  position: "absolute",
                  top: "33.33%",
                  left: 0,
                  width: "100%",
                  height: "33.4%",
                  overflow: "hidden",
                  transform: `translateX(${midSlideX.toFixed(2)}%)`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: 0,
                    width: `${width}px`,
                    height: `${height}px`,
                    transform: "translateY(-50%)",
                  }}
                >
                  <MediaFill rawUrl={getRawMediaAt(0)} alt="Middle Strip" />
                </div>
              </div>

              {/* Strip 2 (Bottom Band: 66.66% -> 100%, slides up at f30) */}
              {frame >= 30 && (
                <div
                  style={{
                    position: "absolute",
                    top: "66.66%",
                    left: 0,
                    width: "100%",
                    height: "33.4%",
                    overflow: "hidden",
                    transform: `translateY(${botSlideY.toFixed(2)}%)`,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: 0,
                      width: `${width}px`,
                      height: `${height}px`,
                      transform: "translateY(-50%)",
                    }}
                  >
                    <MediaFill rawUrl={getRawMediaAt(1)} alt="Bottom Strip" />
                  </div>
                </div>
              )}
            </AbsoluteFill>
          </Sequence>

          {/* --- PHASE 1B: FULL-SCREEN TITLE HOLD CUT (Slot 4, Frames 123 to 158) --- */}
          <Sequence from={123} durationInFrames={35}>
            <AbsoluteFill
              style={{
                transform: `scale(${slot4Scale.toFixed(4)})`,
                filter: "saturate(1.12) contrast(1.04)",
              }}
            >
              <MediaFill rawUrl={getRawMediaAt(3)} alt="Title Hold Clip" />
            </AbsoluteFill>
          </Sequence>

          {/* --- KINETIC 3-WORD TITLE OVERLAY (Persists across f66 -> f158) --- */}
          {frame >= 66 && frame < 158 && (
            <AbsoluteFill
              style={{
                pointerEvents: "none",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "82%",
                  height: `${stripHeightPx * 0.72}px`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* Row 1: Line 1 (Bold White Serif) + Line 2 (Yellow Cursive) */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "center",
                    gap: "18px",
                    lineHeight: 0.95,
                  }}
                >
                  {showWord1 && titleLine1.trim() && (
                    <span
                      style={{
                        fontFamily: "Georgia, 'Times New Roman', serif",
                        fontWeight: 700,
                        fontSize: `${Math.round(width * 0.145)}px`,
                        color: "#FFFFFF",
                        letterSpacing: "-0.02em",
                        textShadow: "0 6px 28px rgba(0, 0, 0, 0.75)",
                        transform: `scale(${word1Scale.toFixed(3)})`,
                        display: "inline-block",
                      }}
                    >
                      {titleLine1}
                    </span>
                  )}

                  {showWord2 && titleLine2.trim() && (
                    <span
                      style={{
                        fontFamily:
                          "'Brush Script MT', 'Segoe Script', 'Snell Roundhand', cursive",
                        fontWeight: 400,
                        fontStyle: "italic",
                        fontSize: `${Math.round(width * 0.125)}px`,
                        color: "#FACC15",
                        textShadow: "0 4px 22px rgba(0, 0, 0, 0.8)",
                        transform: `translateY(14%) scale(${word2Scale.toFixed(3)})`,
                        display: "inline-block",
                      }}
                    >
                      {titleLine2}
                    </span>
                  )}
                </div>

                {/* Row 2: Line 3 (Clean Light White Serif) */}
                {showWord3 && titleLine3.trim() && (
                  <div
                    style={{
                      marginTop: `${Math.round(height * 0.008)}px`,
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      fontWeight: 400,
                      fontSize: `${Math.round(width * 0.135)}px`,
                      color: "#FFFFFF",
                      letterSpacing: "0.01em",
                      lineHeight: 1.0,
                      textShadow: "0 6px 28px rgba(0, 0, 0, 0.78)",
                      transform: `scale(${word3Scale.toFixed(3)})`,
                    }}
                  >
                    {titleLine3}
                  </div>
                )}
              </div>
            </AbsoluteFill>
          )}

          {/* --- PHASE 2: 8 RHYTHMIC B&W-TO-COLOR BEAT SNAPS (Frames 158 to 481) --- */}
          {BW_TO_COLOR_CLIPS.map((spec, idx) => (
            <Sequence
              key={idx}
              from={spec.startFrame}
              durationInFrames={spec.endFrame - spec.startFrame}
            >
              <BwToColorBeatSlide
                rawUrl={getRawMediaAt(spec.mediaIndex)}
                spec={spec}
                index={idx}
              />
            </Sequence>
          ))}
        </AbsoluteFill>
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
