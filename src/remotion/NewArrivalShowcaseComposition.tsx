import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  Sequence,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { OutroCard, OutroProps } from "./OutroCard";

export type OutroTransitionType = "cut" | "fade" | "slice" | "circle" | "slide";

interface NewArrivalShowcaseProps {
  photos: string[]; // Accepts 5 Photos and/or Short Video Clips
  introTitle?: string;
  introSubtitle?: string;
  ctaText?: string;
  showOutro?: boolean;
  muteAudio?: boolean;
  outroData?: OutroProps & { transitionType?: OutroTransitionType };
}

export const CONTENT_END_FRAME = 394; // 13.13s — right as closing directional blur begins
export const BASE_DURATION = 403; // 13.43s @ 30 FPS
export const OUTRO_DURATION = 150; // 5.0s custom Brand Outro
const TRANSITION_FRAMES = 25;

export const getNewArrivalShowcaseTotalFrames = (
  showOutro: boolean = false,
  transition: string = "cut",
) => {
  if (!showOutro) return BASE_DURATION;
  const overlap = transition !== "cut" ? TRANSITION_FRAMES : 0;
  return CONTENT_END_FRAME + OUTRO_DURATION - overlap;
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
}> = ({ rawUrl, style, alt = "Product Media" }) => {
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

// ============================================================================
// PHASE 1: LAYERED POLAROID-STYLE CARD INTRO & TITLE (f0 – f136 | 0.0s – 4.53s)
// Photo 1 used 4x simultaneously: blurred backdrop + 3 stacked white-bordered cards
// ============================================================================
const Phase1LayeredIntro: React.FC<{
  rawUrl: string | null;
  introTitle: string;
  introSubtitle: string;
}> = ({ rawUrl, introTitle, introSubtitle }) => {
  const f = useCurrentFrame(); // 0..135

  // Card 1: Slides in from bottom-right -> settles center-left (f9..f27)
  const card1P = interpolate(f, [9, 27], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const card1Tx = interpolate(card1P, [0, 1], [110, -14]);
  const card1Ty = interpolate(card1P, [0, 1], [115, 2]);
  const card1Rot = interpolate(card1P, [0, 1], [10, -7]);

  // Card 2: Slides in from bottom-right -> overlaps right half of Card 1 (f27..f51)
  const card2P = interpolate(f, [27, 51], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const card2Tx = interpolate(card2P, [0, 1], [115, 16]);
  const card2Ty = interpolate(card2P, [0, 1], [110, -4]);
  const card2Rot = interpolate(card2P, [0, 1], [-8, 6]);

  // Card 3: Slides diagonally from top-left -> settles center on top (f60..f105)
  const card3P = interpolate(f, [60, 105], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const card3Tx = interpolate(card3P, [0, 1], [-118, 0]);
  const card3Ty = interpolate(card3P, [0, 1], [-115, 0]);
  const card3Rot = interpolate(card3P, [0, 1], [-12, 3.5]);

  // Left-to-right text wipe/fade (f30..f72)
  const cleanTitle = introTitle.trim();
  const cleanSub = introSubtitle.trim();
  const hasAnyTitle = cleanTitle.length > 0 || cleanSub.length > 0;

  const titleWipeRightPct = interpolate(f, [30, 72], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const subWipeRightPct = interpolate(f, [30, 57], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textFadeOut = interpolate(f, [125, 130], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Beat Drop Transition at f127..f136: Radial zoom-out blur + RGB split + cross-dissolve
  const exitP = interpolate(f, [126, 136], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const exitScale = interpolate(exitP, [0, 1], [1.0, 1.24]);
  const exitBlur = exitP * 18;
  const exitOpacity = interpolate(exitP, [0, 0.4, 1], [1, 0.9, 0]);
  const rgbShiftPx = exitP * 16;

  const titleFontSize =
    cleanTitle.length <= 14 ? 76 : cleanTitle.length <= 24 ? 58 : 46;
  const subFontSize =
    cleanSub.length <= 18 ? 44 : cleanSub.length <= 28 ? 36 : 30;

  const renderCardStack = (extraFilter?: string, offsetX = 0) => (
    <AbsoluteFill
      style={{
        transform: `translateX(${offsetX}px) scale(${exitScale.toFixed(4)})`,
        filter: extraFilter,
      }}
    >
      {/* Heavily Blurred Zoomed Backdrop of Photo 1 */}
      <AbsoluteFill
        style={{
          transform: "scale(1.22)",
          filter: "blur(26px) brightness(0.78)",
        }}
      >
        <MediaFill rawUrl={rawUrl} alt="Blurred Backdrop" />
      </AbsoluteFill>

      {/* Card 1 (Bottom-Right -> Center-Left) */}
      {f >= 9 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: "58%",
              height: "46%",
              border: "12px solid #FFFFFF",
              borderRadius: "6px",
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(0,0,0,0.42)",
              transform: `translate(${card1Tx.toFixed(2)}%, ${card1Ty.toFixed(2)}%) rotate(${card1Rot.toFixed(2)}deg)`,
            }}
          >
            <MediaFill rawUrl={rawUrl} alt="Intro Card 1" />
          </div>
        </AbsoluteFill>
      )}

      {/* Card 2 (Bottom-Right -> Center-Right) */}
      {f >= 27 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: "58%",
              height: "46%",
              border: "12px solid #FFFFFF",
              borderRadius: "6px",
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
              transform: `translate(${card2Tx.toFixed(2)}%, ${card2Ty.toFixed(2)}%) rotate(${card2Rot.toFixed(2)}deg)`,
            }}
          >
            <MediaFill rawUrl={rawUrl} alt="Intro Card 2" />
          </div>
        </AbsoluteFill>
      )}

      {/* Card 3 (Top-Left -> Dead Center on Top) */}
      {f >= 60 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: "62%",
              height: "50%",
              border: "13px solid #FFFFFF",
              borderRadius: "6px",
              overflow: "hidden",
              boxShadow: "0 30px 75px rgba(0,0,0,0.52)",
              transform: `translate(${card3Tx.toFixed(2)}%, ${card3Ty.toFixed(2)}%) rotate(${card3Rot.toFixed(2)}deg)`,
            }}
          >
            <MediaFill rawUrl={rawUrl} alt="Intro Card 3" />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ opacity: exitOpacity, overflow: "hidden" }}>
      {/* Base Card Stack */}
      {renderCardStack(
        exitBlur > 0.2 ? `blur(${exitBlur.toFixed(1)}px)` : undefined,
      )}

      {/* Chromatic Aberration (RGB Split) Fringing during Beat-Drop Exit (f127..f136) */}
      {exitP > 0.05 && (
        <>
          <AbsoluteFill
            style={{
              opacity: exitP * 0.45,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          >
            {renderCardStack(
              `blur(${(exitBlur * 0.8).toFixed(1)}px) sepia(1) hue-rotate(-50deg) saturate(4)`,
              -rgbShiftPx,
            )}
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              opacity: exitP * 0.45,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          >
            {renderCardStack(
              `blur(${(exitBlur * 0.8).toFixed(1)}px) sepia(1) hue-rotate(155deg) saturate(4)`,
              rgbShiftPx,
            )}
          </AbsoluteFill>
        </>
      )}

      {/* Centered Editorial Title Overlay ("NEW ARRIVAL" / "Luxury Collection") */}
      {hasAnyTitle && f >= 30 && textFadeOut > 0.01 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            padding: "0 64px",
            opacity: textFadeOut,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px",
              textAlign: "center",
            }}
          >
            {cleanTitle.length > 0 && (
              <div
                style={{
                  color: "#FFFFFF",
                  fontSize: `${titleFontSize}px`,
                  fontWeight: 900,
                  fontFamily: "sans-serif",
                  letterSpacing: "0.1em",
                  lineHeight: 1.05,
                  textTransform: "uppercase",
                  textShadow: "0 6px 28px rgba(0,0,0,0.68)",
                  clipPath: `inset(0 ${titleWipeRightPct.toFixed(2)}% 0 0)`,
                  wordBreak: "break-word",
                }}
              >
                {cleanTitle}
              </div>
            )}

            {cleanSub.length > 0 && (
              <div
                style={{
                  color: "rgba(255,255,255,0.96)",
                  fontSize: `${subFontSize}px`,
                  fontWeight: 400,
                  fontStyle: "italic",
                  fontFamily: "Georgia, serif",
                  letterSpacing: "0.04em",
                  lineHeight: 1.15,
                  textShadow: "0 4px 20px rgba(0,0,0,0.68)",
                  clipPath: `inset(0 ${subWipeRightPct.toFixed(2)}% 0 0)`,
                  wordBreak: "break-word",
                }}
              >
                {cleanSub}
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// PHASE 2: FULL-SCREEN PRODUCT SLIDESHOW & PERSISTENT CTA (f130 – f403)
// Photo 2 -> Cross-Dissolve -> Photo 3 -> Dip to Black -> Photo 4 -> Cross-Dissolve -> Photo 5
// ============================================================================
const Phase2Slideshow: React.FC<{
  photos: (string | null)[];
  ctaText: string;
}> = ({ photos, ctaText }) => {
  const f = useCurrentFrame(); // 0 = global f130, 6 = global f136, 273 = global f403

  // Local frame landmarks (relative to global f130):
  // Photo 2: 0..76 (global 130..206) — blur resolve 6..12, cross-dissolve out 66..76
  // Photo 3: 66..144 (global 196..274) — cross-dissolve in 66..76, dip to black 138..144
  // Photo 4: 144..217 (global 274..347) — fade up from black 144..150, cross-dissolve out 204..217
  // Photo 5: 204..273 (global 334..403) — cross-dissolve in 204..217, hold 217..260, directional blur + darken 260..273

  const p2Blur = interpolate(f, [4, 12], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2Scale = interpolate(f, [6, 76], [1.04, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2Opacity = interpolate(f, [66, 76], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p3Opacity =
    f < 76
      ? interpolate(f, [66, 76], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(f, [138, 144], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const p3Scale = interpolate(f, [66, 144], [1.0, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p4Opacity =
    f < 152
      ? interpolate(f, [144, 150], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(f, [204, 217], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const p4Scale = interpolate(f, [144, 217], [1.03, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p5Opacity = interpolate(f, [204, 217], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p5Scale = interpolate(f, [204, 273], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Closing Directional Blur + Darken Sweep (local f260..273 => global 390..403)
  const closingBlur = interpolate(f, [260, 273], [0, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const closingDark = interpolate(f, [260, 273], [0, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Persistent Upper-Right CTA ("SHOP NOW!") across Photo 4 -> Photo 5 (local f146..260 => global 276..390)
  const cleanCta = ctaText.trim();
  const hasCta = cleanCta.length > 0;
  const ctaWipeRightPct = interpolate(f, [146, 164], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const ctaFadeOut = interpolate(f, [238, 260], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ctaFontSize =
    cleanCta.length <= 12 ? 52 : cleanCta.length <= 20 ? 42 : 34;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* Photo 2 */}
      {f <= 78 && (
        <AbsoluteFill
          style={{
            opacity: p2Opacity,
            transform: `scale(${p2Scale.toFixed(4)})`,
            filter: p2Blur > 0.2 ? `blur(${p2Blur.toFixed(1)}px)` : undefined,
          }}
        >
          <MediaFill rawUrl={photos[1]} alt="Showcase Photo 2" />
        </AbsoluteFill>
      )}

      {/* Photo 3 */}
      {f >= 65 && f <= 145 && (
        <AbsoluteFill
          style={{
            opacity: p3Opacity,
            transform: `scale(${p3Scale.toFixed(4)})`,
          }}
        >
          <MediaFill rawUrl={photos[2]} alt="Showcase Photo 3" />
        </AbsoluteFill>
      )}

      {/* Photo 4 */}
      {f >= 143 && f <= 219 && (
        <AbsoluteFill
          style={{
            opacity: p4Opacity,
            transform: `scale(${p4Scale.toFixed(4)})`,
          }}
        >
          <MediaFill rawUrl={photos[3]} alt="Showcase Photo 4" />
        </AbsoluteFill>
      )}

      {/* Photo 5 */}
      {f >= 203 && (
        <AbsoluteFill
          style={{
            opacity: p5Opacity,
            transform: `scale(${p5Scale.toFixed(4)})`,
            filter:
              closingBlur > 0.2
                ? `blur(${closingBlur.toFixed(1)}px)`
                : undefined,
          }}
        >
          <MediaFill rawUrl={photos[4]} alt="Showcase Photo 5" />
        </AbsoluteFill>
      )}

      {/* Persistent Upper-Right CTA ("SHOP NOW!") */}
      {hasCta && f >= 146 && ctaFadeOut > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: "14%",
            right: "7%",
            maxWidth: "70%",
            textAlign: "right",
            opacity: ctaFadeOut,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              color: "#FFFFFF",
              fontSize: `${ctaFontSize}px`,
              fontWeight: 900,
              fontFamily: "sans-serif",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              textShadow: "0 4px 22px rgba(0,0,0,0.65)",
              clipPath: `inset(0 ${ctaWipeRightPct.toFixed(2)}% 0 0)`,
              wordBreak: "break-word",
            }}
          >
            {cleanCta}
          </div>
        </div>
      )}

      {/* Closing Dark Sweep */}
      {closingDark > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#000000",
            opacity: closingDark,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// MAIN COMPOSITION
// ============================================================================
export const NewArrivalShowcaseComposition: React.FC<
  NewArrivalShowcaseProps
> = ({
  photos,
  introTitle = "NEW ARRIVAL",
  introSubtitle = "Luxury Collection",
  ctaText = "SHOP NOW!",
  showOutro = false,
  muteAudio = false,
  outroData,
}) => {
  const frame = useCurrentFrame();

  const transitionType = outroData?.transitionType || "cut";
  const overlapDur =
    showOutro && transitionType !== "cut" ? TRANSITION_FRAMES : 0;
  const outroStartFrame = CONTENT_END_FRAME - overlapDur;

  const getRawMediaAt = (index: number): string | null => {
    if (!photos || photos.length === 0) return null;
    return photos[index % photos.length];
  };

  const resolvedPhotos = [0, 1, 2, 3, 4].map((i) => getRawMediaAt(i));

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

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      <Sequence
        from={0}
        durationInFrames={showOutro ? CONTENT_END_FRAME : BASE_DURATION}
      >
        {!muteAudio && (
          <Audio
            src={staticFile("audio/new arrival showcase.mp3")}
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

        {/* Phase 2 starts underneath Phase 1 at f130 so the RGB blur cross-dissolves cleanly */}
        <Sequence from={130} durationInFrames={BASE_DURATION - 130}>
          <Phase2Slideshow photos={resolvedPhotos} ctaText={ctaText} />
        </Sequence>

        {/* Phase 1: Layered Polaroid Card Intro & Editorial Title (0.0s – 4.53s) */}
        <Sequence from={0} durationInFrames={136}>
          <Phase1LayeredIntro
            rawUrl={resolvedPhotos[0]}
            introTitle={introTitle}
            introSubtitle={introSubtitle}
          />
        </Sequence>
      </Sequence>

      {/* --- CUSTOM BRAND OUTRO SEQUENCE --- */}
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
