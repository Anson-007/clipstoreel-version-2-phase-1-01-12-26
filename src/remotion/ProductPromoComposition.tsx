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

interface ProductPromoProps {
  photos: string[]; // Accepts 5 Photos and/or Short Video Clips
  introTitle?: string;
  ctaText?: string;
  showOutro?: boolean;
  muteAudio?: boolean;
  outroData?: OutroProps & { transitionType?: OutroTransitionType };
}

export const CONTENT_END_FRAME = 648; // 21.6s — right after golden bokeh flare before fade to black
export const BASE_DURATION = 664; // 22.13s @ 30 FPS
export const OUTRO_DURATION = 150; // 5.0s custom Brand Outro
const TRANSITION_FRAMES = 25;

export const getProductPromoTotalFrames = (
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
// PHASE 1: 5-PANEL COLLAGE INTRO & CUSTOM TITLE (f0 – f130 | 0.0s – 4.33s)
// ============================================================================
const Phase1CollageIntro: React.FC<{
  photos: (string | null)[];
  introTitle: string;
}> = ({ photos, introTitle }) => {
  const f = useCurrentFrame(); // 0..129

  // Brief black intro (0..3) and hard black cut tail (126..129)
  if (f < 4 || f >= 126) {
    return <AbsoluteFill style={{ backgroundColor: "#000000" }} />;
  }

  const p1Slide = interpolate(f, [4, 11], [-115, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const p2Slide = interpolate(f, [12, 19], [-115, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const p3Slide = interpolate(f, [18, 25], [115, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const p4Slide = interpolate(f, [26, 33], [115, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const p5Slide = interpolate(f, [33, 40], [115, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const cleanTitle = introTitle.trim();
  const hasTitle = cleanTitle.length > 0;
  const titleFontSize =
    cleanTitle.length <= 14 ? 88 : cleanTitle.length <= 24 ? 68 : 54;
  const echoFontSize = titleFontSize + 4;

  // Title & Echo Animations (f39..124)
  const titleVisible = hasTitle && f >= 39 && f < 124;
  const titleOpacity = interpolate(f, [39, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleScale = interpolate(f, [39, 52], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const echoScale = interpolate(f, [40, 72], [1.0, 1.52], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const echoOpacity = interpolate(f, [40, 50, 72], [0, 0.42, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barWidthPct = interpolate(f, [66, 78], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const bgDim = interpolate(f, [39, 55], [0, 0.36], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0D0D12",
        padding: "14px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          gap: "12px",
        }}
      >
        {/* LEFT COLUMN: 2 Panels (Photo 1 Top, Photo 2 Bottom) */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div
            style={{
              flex: 1.08,
              borderRadius: "10px",
              overflow: "hidden",
              transform: `translateX(${p1Slide}%)`,
              backgroundColor: "#14141A",
            }}
          >
            <MediaFill rawUrl={photos[0]} alt="Intro Panel 1" />
          </div>
          <div
            style={{
              flex: 0.92,
              borderRadius: "10px",
              overflow: "hidden",
              transform: `translateX(${p2Slide}%)`,
              backgroundColor: "#14141A",
            }}
          >
            <MediaFill rawUrl={photos[1]} alt="Intro Panel 2" />
          </div>
        </div>

        {/* RIGHT COLUMN: 3 Panels (Photo 3 Top, Photo 4 Mid, Photo 5 Bottom) */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div
            style={{
              flex: 1,
              borderRadius: "10px",
              overflow: "hidden",
              transform: `translateX(${p3Slide}%)`,
              backgroundColor: "#14141A",
            }}
          >
            <MediaFill rawUrl={photos[2]} alt="Intro Panel 3" />
          </div>
          <div
            style={{
              flex: 1,
              borderRadius: "10px",
              overflow: "hidden",
              transform: `translateX(${p4Slide}%)`,
              backgroundColor: "#14141A",
            }}
          >
            <MediaFill rawUrl={photos[3]} alt="Intro Panel 4" />
          </div>
          <div
            style={{
              flex: 1,
              borderRadius: "10px",
              overflow: "hidden",
              transform: `translateX(${p5Slide}%)`,
              backgroundColor: "#14141A",
            }}
          >
            <MediaFill rawUrl={photos[4]} alt="Intro Panel 5" />
          </div>
        </div>
      </div>

      {/* Subtle Dark Vignette Behind Title */}
      {titleVisible && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at center, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.18) 65%, transparent 100%)",
            opacity: bgDim / 0.36,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Centered Custom Intro Title + Ghost Echo + Accent Bars */}
      {titleVisible && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            padding: "0 70px",
          }}
        >
          {/* Expanding Kinetic Ghost Echo */}
          {echoOpacity > 0.01 && (
            <div
              style={{
                position: "absolute",
                maxWidth: "820px",
                color: "#FFFFFF",
                fontSize: `${echoFontSize}px`,
                fontWeight: 900,
                fontFamily: "sans-serif",
                letterSpacing: "0.08em",
                textAlign: "center",
                lineHeight: 1.04,
                opacity: echoOpacity,
                transform: `scale(${echoScale.toFixed(3)})`,
                whiteSpace: "pre-line",
                wordBreak: "break-word",
              }}
            >
              {cleanTitle}
            </div>
          )}

          {/* Crisp Foreground Title Block */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "18px",
              maxWidth: "820px",
              opacity: titleOpacity,
              transform: `scale(${titleScale.toFixed(3)})`,
            }}
          >
            <div
              style={{
                width: `${barWidthPct * 4.4}px`,
                height: "4px",
                backgroundColor: "#FFFFFF",
                boxShadow: "0 0 18px rgba(255,255,255,0.65)",
              }}
            />
            <div
              style={{
                color: "#FFFFFF",
                fontSize: `${titleFontSize}px`,
                fontWeight: 900,
                fontFamily: "sans-serif",
                letterSpacing: "0.08em",
                textAlign: "center",
                lineHeight: 1.04,
                textShadow: "0 10px 35px rgba(0,0,0,0.8)",
                whiteSpace: "pre-line",
                wordBreak: "break-word",
              }}
            >
              {cleanTitle}
            </div>
            <div
              style={{
                width: `${barWidthPct * 4.4}px`,
                height: "4px",
                backgroundColor: "#FFFFFF",
                boxShadow: "0 0 18px rgba(255,255,255,0.65)",
              }}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// PHASE 2: LAYERED B&W-TO-COLOR REVEAL — PHOTO 2 (f130 – f190 | 4.33s – 6.33s)
// ============================================================================
const Phase2LayeredReveal: React.FC<{ rawUrl: string | null }> = ({
  rawUrl,
}) => {
  const f = useCurrentFrame(); // 0..59

  // Dual B&W Zoom-in (f0..26)
  const card1Scale = interpolate(f, [0, 26], [0.42, 0.86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const card2IntroScale = interpolate(f, [0, 26], [0.32, 0.62], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Card 1 right-to-left color wipe (f27..35)
  const card1WipeLeftPct = interpolate(f, [27, 35], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Card 2 slides up to center & expands to full screen (f36..52)
  const card2RiseP = interpolate(f, [36, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const card2ExpandP = interpolate(f, [44, 53], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const card2Tx = interpolate(card2RiseP, [0, 1], [18, 0]);
  const card2Ty = interpolate(card2RiseP, [0, 1], [22, 0]);
  const card2Rot = interpolate(card2RiseP, [0, 1], [6, 0]);
  const card2Scale =
    f < 36
      ? card2IntroScale
      : interpolate(
          card2ExpandP,
          [0, 1],
          [interpolate(card2RiseP, [0, 1], [0.62, 0.88]), 1.0],
        );
  const card2Radius = interpolate(card2ExpandP, [0, 1], [20, 0]);

  // Card 2 left-to-right color wipe (f44..53)
  const card2WipeRightPct = interpolate(f, [44, 53], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* Upper-Left Card 1 */}
      {card2ExpandP < 0.99 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: `translate(-8%, -7%) rotate(-4deg) scale(${card1Scale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(0,0,0,0.7)",
              position: "relative",
            }}
          >
            <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.15)" }}>
              <MediaFill rawUrl={rawUrl} alt="Card 1 B&W" />
            </AbsoluteFill>
            {f >= 27 && (
              <AbsoluteFill
                style={{
                  clipPath: `inset(0 0 0 ${card1WipeLeftPct.toFixed(2)}%)`,
                }}
              >
                <MediaFill rawUrl={rawUrl} alt="Card 1 Color" />
              </AbsoluteFill>
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* Lower-Right -> Center Foreground Card 2 */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: `translate(${card2Tx.toFixed(2)}%, ${card2Ty.toFixed(2)}%) rotate(${card2Rot.toFixed(2)}deg) scale(${card2Scale.toFixed(4)})`,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: `${card2Radius}px`,
            overflow: "hidden",
            boxShadow:
              card2ExpandP < 0.95 ? "0 28px 70px rgba(0,0,0,0.8)" : undefined,
            position: "relative",
          }}
        >
          <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.15)" }}>
            <MediaFill rawUrl={rawUrl} alt="Card 2 B&W" />
          </AbsoluteFill>
          {f >= 44 && (
            <AbsoluteFill
              style={{
                clipPath: `inset(0 ${card2WipeRightPct.toFixed(2)}% 0 0)`,
              }}
            >
              <MediaFill rawUrl={rawUrl} alt="Card 2 Color" />
            </AbsoluteFill>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ============================================================================
// PHASE 3: SCROLLABLE THUMBNAIL GALLERY SIDEBAR (f190 – f240 | 6.33s – 8.0s)
// ============================================================================
const Phase3GallerySidebar: React.FC<{ photos: (string | null)[] }> = ({
  photos,
}) => {
  const f = useCurrentFrame(); // 0..49

  // Stepped scroll progress across Slots 0 -> 1 -> 2 -> 3
  const slotPos = interpolate(
    f,
    [0, 6, 14, 21, 29, 36, 44, 49],
    [0, 0, 1, 1, 2, 2, 3, 3],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    },
  );

  const sidebarX = interpolate(f, [0, 5], [-120, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const thumbUrls = [photos[1], photos[1], photos[2], photos[3], photos[4]];
  const THUMB_H = 126;
  const THUMB_GAP = 14;

  return (
    <AbsoluteFill style={{ backgroundColor: "#050508", overflow: "hidden" }}>
      {/* Vertically Scrolling Main Viewport */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "400%",
          transform: `translateY(${(-slotPos * 25).toFixed(3)}%)`,
        }}
      >
        {/* Slot 1: Vertical full-bleed Photo 2 */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "25%",
            overflow: "hidden",
          }}
        >
          <MediaFill rawUrl={photos[1]} alt="Gallery Slot 1" />
        </div>

        {/* Slot 2: Wide letterboxed Photo 2 on black */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "25%",
            backgroundColor: "#050508",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "52%",
              overflow: "hidden",
            }}
          >
            <MediaFill rawUrl={photos[1]} alt="Gallery Slot 2 Wide" />
          </div>
        </div>

        {/* Slot 3: Wide letterboxed Photo 3 on black */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "25%",
            backgroundColor: "#050508",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "52%",
              overflow: "hidden",
            }}
          >
            <MediaFill rawUrl={photos[2]} alt="Gallery Slot 3 Wide" />
          </div>
        </div>

        {/* Slot 4: Full-bleed Photo 4 */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "25%",
            overflow: "hidden",
          }}
        >
          <MediaFill rawUrl={photos[3]} alt="Gallery Slot 4" />
        </div>
      </div>

      {/* Left Vertical Filmstrip Sidebar */}
      <div
        style={{
          position: "absolute",
          left: "28px",
          top: "50%",
          transform: `translate(${sidebarX}px, -50%)`,
          padding: "14px 12px",
          borderRadius: "20px",
          backgroundColor: "rgba(10, 10, 16, 0.72)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 18px 45px rgba(0,0,0,0.55)",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: `${THUMB_GAP}px`,
          }}
        >
          {thumbUrls.map((url, idx) => (
            <div
              key={idx}
              style={{
                width: "92px",
                height: `${THUMB_H}px`,
                borderRadius: "10px",
                overflow: "hidden",
                opacity: Math.abs(slotPos - idx) < 0.6 ? 1 : 0.55,
              }}
            >
              <MediaFill rawUrl={url} alt={`Thumb ${idx + 1}`} />
            </div>
          ))}

          {/* Sliding White Active Selection Frame */}
          <div
            style={{
              position: "absolute",
              top: `${slotPos * (THUMB_H + THUMB_GAP) - 4}px`,
              left: "-4px",
              width: "100px",
              height: `${THUMB_H + 8}px`,
              borderRadius: "13px",
              border: "4px solid #FFFFFF",
              boxShadow: "0 0 18px rgba(255,255,255,0.65)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// PHASE 4: TILTED CARD SLIDE — PHOTO 2 -> PHOTO 3 (f240 – f307 | 8.0s – 10.23s)
// ============================================================================
const Phase4TiltedCardSlide: React.FC<{
  photo2: string | null;
  photo3: string | null;
}> = ({ photo2, photo3 }) => {
  const f = useCurrentFrame(); // 0..66

  // Shrink Photo 2 into tilted card (f0..9)
  const shrinkP = interpolate(f, [0, 9], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Diagonal swap Photo 2 -> Photo 3 (f9..25)
  const swapP = interpolate(f, [9, 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Expand Photo 3 to full screen (f25..32)
  const expandP = interpolate(f, [25, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const p2Scale = interpolate(shrinkP, [0, 1], [1.0, 0.78]);
  const p2Rot = interpolate(shrinkP, [0, 1], [0, -8]);
  const p2Tx = interpolate(swapP, [0, 1], [0, -115]);
  const p2Ty = interpolate(swapP, [0, 1], [0, -85]);

  const p3Tx = interpolate(swapP, [0, 1], [115, 0]);
  const p3Ty = interpolate(swapP, [0, 1], [85, 0]);
  const p3Rot = interpolate(swapP, [0, 1], [9, 0]);
  const p3Scale =
    f < 25
      ? 0.78
      : interpolate(expandP, [0, 1], [0.78, 1.0]) *
        interpolate(f, [32, 66], [1.0, 1.05], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const p3Radius = interpolate(expandP, [0, 1], [28, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A1024", overflow: "hidden" }}>
      {/* Dark Blurred Background */}
      {expandP < 0.99 && (
        <AbsoluteFill
          style={{
            transform: "scale(1.2)",
            filter: "blur(26px) brightness(0.45)",
          }}
        >
          <MediaFill rawUrl={swapP > 0.5 ? photo3 : photo2} alt="Blurred BG" />
        </AbsoluteFill>
      )}

      {/* Outgoing Tilted Card: Photo 2 */}
      {f < 26 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: `translate(${p2Tx.toFixed(2)}%, ${p2Ty.toFixed(2)}%) rotate(${p2Rot.toFixed(2)}deg) scale(${p2Scale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: `${interpolate(shrinkP, [0, 1], [0, 28])}px`,
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
            }}
          >
            <MediaFill rawUrl={photo2} alt="Photo 2 Outgoing Card" />
          </div>
        </AbsoluteFill>
      )}

      {/* Incoming Tilted Card -> Full Screen: Photo 3 */}
      {f >= 8 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: `translate(${p3Tx.toFixed(2)}%, ${p3Ty.toFixed(2)}%) rotate(${p3Rot.toFixed(2)}deg) scale(${p3Scale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: `${p3Radius}px`,
              overflow: "hidden",
              boxShadow:
                expandP < 0.95 ? "0 24px 60px rgba(0,0,0,0.65)" : undefined,
            }}
          >
            <MediaFill rawUrl={photo3} alt="Photo 3 Incoming Card" />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// PHASE 5: DIAGONAL COLOR-STRIPE WIPE — PHOTO 3 -> PHOTO 1 (f307 – f388 | 10.23s – 12.93s)
// ============================================================================
const Phase5DiagonalStripeWipe: React.FC<{
  photo3: string | null;
  photo1: string | null;
}> = ({ photo3, photo1 }) => {
  const f = useCurrentFrame(); // 0..80

  // 0..18: Slanted full-color band of Photo 1 sweeps L->R over B&W Photo 3, leaving B&W Photo 1 behind
  if (f < 18) {
    const lead = interpolate(f, [0, 18], [0, 155], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    const bandW = 24;
    const slant = 24;
    const trail = lead - bandW;

    return (
      <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
        {/* Underlying Photo 3 in B&W */}
        <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.15)" }}>
          <MediaFill rawUrl={photo3} alt="Photo 3 B&W Base" />
        </AbsoluteFill>

        {/* Trailing Photo 1 in B&W */}
        <AbsoluteFill
          style={{
            filter: "grayscale(1) contrast(1.15)",
            clipPath: `polygon(0 0, ${trail}% 0, ${trail - slant}% 100%, 0 100%)`,
          }}
        >
          <MediaFill rawUrl={photo1} alt="Photo 1 B&W Trail" />
        </AbsoluteFill>

        {/* Leading Slanted Color Stripe of Photo 1 */}
        <AbsoluteFill
          style={{
            clipPath: `polygon(${trail}% 0, ${lead}% 0, ${lead - slant}% 100%, ${trail - slant}% 100%)`,
            filter: "saturate(1.25) contrast(1.08)",
          }}
        >
          <MediaFill rawUrl={photo1} alt="Photo 1 Color Stripe" />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 18..31: Full-screen B&W Hold of Photo 1
  if (f < 31) {
    return (
      <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.15)" }}>
        <MediaFill rawUrl={photo1} alt="Photo 1 B&W Hold" />
      </AbsoluteFill>
    );
  }

  // 31..80: Instant hard color snap + subtle slow drift
  const driftScale = interpolate(f, [31, 80], [1.04, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const snapPop = interpolate(f, [31, 34], [1.28, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${driftScale.toFixed(4)})`,
          filter: `brightness(${snapPop.toFixed(2)})`,
        }}
      >
        <MediaFill rawUrl={photo1} alt="Photo 1 Full Color" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ============================================================================
// PHASE 6: 3D FLOATING CARD SWARM — PHOTO 4 (f388 – f487 | 12.93s – 16.23s)
// ============================================================================
const Phase6FloatingCards: React.FC<{ rawUrl: string | null }> = ({
  rawUrl,
}) => {
  const f = useCurrentFrame(); // 0..98

  // 59..98: Crisp Full-Screen Hold of Photo 4
  if (f >= 59) {
    const holdScale = interpolate(f, [59, 98], [1.04, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${holdScale.toFixed(4)})` }}>
          <MediaFill rawUrl={rawUrl} alt="Photo 4 Full Hold" />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // Background out-of-focus drifting cards
  const bgCards = [
    { x: -34, y: -28, s: 0.36, r: -16, blur: 8, dx: 6, dy: -10 },
    { x: 36, y: -22, s: 0.34, r: 14, blur: 9, dx: -5, dy: -8 },
    { x: -38, y: 24, s: 0.32, r: 11, blur: 10, dx: 8, dy: -12 },
    { x: 34, y: 28, s: 0.38, r: -12, blur: 7, dx: -7, dy: -10 },
    { x: 0, y: -38, s: 0.28, r: 6, blur: 12, dx: 4, dy: -6 },
    { x: 2, y: 38, s: 0.3, r: -8, blur: 11, dx: -4, dy: -8 },
  ];

  const driftP = interpolate(f, [0, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Hero card rises from bottom & rotates upright (f0..34), holds (f34..45), then zoom-blurs full screen (f45..59)
  const riseP = interpolate(f, [0, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const zoomP = interpolate(f, [45, 59], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const heroTy = interpolate(riseP, [0, 1], [95, 0]);
  const heroRot = interpolate(riseP, [0, 1], [22, 0]);
  const heroScale =
    f < 45
      ? interpolate(riseP, [0, 1], [0.52, 0.64])
      : interpolate(zoomP, [0, 1], [0.64, 1.05]);
  const radialBlur = interpolate(f, [46, 53, 59], [0, 10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040407", overflow: "hidden" }}>
      {/* Out-of-focus 3D Swarm Background Cards */}
      {bgCards.map((c, idx) => (
        <AbsoluteFill
          key={idx}
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: interpolate(zoomP, [0, 0.6], [0.55, 0], {
              extrapolateRight: "clamp",
            }),
            transform: `translate(${c.x + c.dx * driftP}%, ${c.y + c.dy * driftP}%) rotate(${c.r}deg) scale(${c.s})`,
            filter: `blur(${c.blur}px)`,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "24px",
              overflow: "hidden",
              border: "6px solid rgba(255,255,255,0.28)",
            }}
          >
            <MediaFill rawUrl={rawUrl} alt={`Float Card ${idx + 1}`} />
          </div>
        </AbsoluteFill>
      ))}

      {/* Sharp Rising Hero Card */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${heroTy.toFixed(2)}%) rotate(${heroRot.toFixed(2)}deg) scale(${heroScale.toFixed(4)})`,
          filter:
            radialBlur > 0.2 ? `blur(${radialBlur.toFixed(1)}px)` : undefined,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: `${interpolate(zoomP, [0, 1], [26, 0])}px`,
            overflow: "hidden",
            border: `${interpolate(zoomP, [0, 1], [8, 0])}px solid rgba(255,255,255,0.9)`,
            boxShadow: "0 30px 80px rgba(0,0,0,0.75)",
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 4 Hero Card" />
        </div>
      </AbsoluteFill>

      {/* Radial Motion-Blur Zoom Echoes during f46..58 */}
      {radialBlur > 0.5 &&
        [1.15, 1.32].map((sc, i) => (
          <AbsoluteFill
            key={`echo-${i}`}
            style={{
              opacity: (radialBlur / 10) * (0.34 - i * 0.1),
              transform: `scale(${sc})`,
              filter: `blur(${8 + i * 6}px)`,
              pointerEvents: "none",
            }}
          >
            <MediaFill rawUrl={rawUrl} alt={`Zoom Echo ${i}`} />
          </AbsoluteFill>
        ))}
    </AbsoluteFill>
  );
};

// ============================================================================
// PHASE 7: 3D BOOK-PAGE FLIP + CUSTOM CTA TEXT + SMARTPHONE VIEWFINDERS + BOKEH
// (f487 – f664 | 16.23s – 22.13s)
// ============================================================================
const SmartphoneViewfinder: React.FC<{
  rawUrl: string | null;
  shutterDarkness: number;
  width: number;
  height: number;
}> = ({ rawUrl, shutterDarkness, width, height }) => {
  return (
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: "34px",
        backgroundColor: "#101015",
        padding: "10px",
        border: "3px solid rgba(255,255,255,0.28)",
        boxShadow:
          "0 24px 60px rgba(0,0,0,0.72), inset 0 0 0 2px rgba(0,0,0,0.9)",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {/* Dynamic Island / Speaker Notch */}
      <div
        style={{
          position: "absolute",
          top: "18px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "62px",
          height: "14px",
          borderRadius: "99px",
          backgroundColor: "#000000",
          zIndex: 4,
        }}
      />

      {/* Screen Area */}
      <div
        style={{
          flex: 1,
          borderRadius: "24px",
          overflow: "hidden",
          position: "relative",
          backgroundColor: "#000000",
        }}
      >
        <MediaFill rawUrl={rawUrl} alt="Phone Camera Feed" />

        {/* Camera Focus Brackets + REC Badge */}
        <div
          style={{
            position: "absolute",
            top: "26px",
            left: "16px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "3px 8px",
            borderRadius: "99px",
            backgroundColor: "rgba(0,0,0,0.45)",
            color: "#FFFFFF",
            fontSize: "11px",
            fontWeight: 700,
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "99px",
              backgroundColor: "#EF4444",
            }}
          />
          PHOTO
        </div>

        {/* Center Focus Frame */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: "72px",
            height: "72px",
            transform: "translate(-50%, -55%)",
            border: "2px solid rgba(255, 215, 0, 0.85)",
            borderRadius: "6px",
            pointerEvents: "none",
          }}
        />

        {/* Bottom Camera Controls Bar */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "64px",
            background:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "99px",
              border: "3px solid #FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "99px",
                backgroundColor: "#FFFFFF",
              }}
            />
          </div>
        </div>

        {/* Shutter Flicker Flash */}
        {shutterDarkness > 0.01 && (
          <AbsoluteFill
            style={{
              backgroundColor: "#000000",
              opacity: shutterDarkness,
              pointerEvents: "none",
            }}
          />
        )}
      </div>
    </div>
  );
};

const Phase7BookFlipAndOrderNow: React.FC<{
  photo4: string | null;
  photo5: string | null;
  ctaText: string;
}> = ({ photo4, photo5, ctaText }) => {
  const f = useCurrentFrame(); // 0..176 (global 487..663)

  // --- PART A: 3D BOOK-PAGE FLIP (f0..57) ---
  if (f < 57) {
    const shrinkP = interpolate(f, [0, 9], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });

    // Unfold B&W left page (f9..17), hold side-by-side (f17..23), flip right across Photo 4 (f23..38)
    const unfoldDeg = interpolate(f, [9, 17], [-95, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const turnDeg = interpolate(f, [23, 38], [0, 180], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    const pageAngle = f < 23 ? unfoldDeg : turnDeg;

    // Rapid zoom to full screen (f47..57)
    const zoomFullP = interpolate(f, [47, 57], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });

    const cardScale =
      f < 47
        ? interpolate(shrinkP, [0, 1], [1.0, 0.56])
        : interpolate(zoomFullP, [0, 1], [0.56, 1.0]);
    const cardRadius =
      f < 47
        ? interpolate(shrinkP, [0, 1], [0, 20])
        : interpolate(zoomFullP, [0, 1], [20, 0]);

    const showColorFace = pageAngle >= 90;

    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#0B0B10",
          overflow: "hidden",
          perspective: "1600px",
        }}
      >
        {/* Dark Blurred B&W Photo 5 Background */}
        <AbsoluteFill
          style={{
            transform: "scale(1.18)",
            filter: "grayscale(1) blur(20px) brightness(0.42)",
            opacity: shrinkP,
          }}
        >
          <MediaFill rawUrl={photo5} alt="Photo 5 Dark BG" />
        </AbsoluteFill>

        {/* Centered Book Card Container */}
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              transform: `scale(${cardScale.toFixed(4)})`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Base Right Card: Photo 4 (replaced by Photo 5 color once page finishes turning) */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: `${cardRadius}px`,
                overflow: "hidden",
                boxShadow: "0 28px 80px rgba(0,0,0,0.7)",
              }}
            >
              <MediaFill
                rawUrl={f >= 38 ? photo5 : photo4}
                alt="Base Book Card"
              />
            </div>

            {/* Hinged Turning Page on Left Edge of Card (f9..38) */}
            {f >= 9 && f < 38 && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: "-100%",
                  width: "100%",
                  height: "100%",
                  transformOrigin: "right center",
                  transform: `rotateY(${pageAngle.toFixed(2)}deg)`,
                  borderRadius: "20px",
                  overflow: "hidden",
                  boxShadow: "0 22px 60px rgba(0,0,0,0.65)",
                  border: "4px solid rgba(255,255,255,0.65)",
                }}
              >
                <AbsoluteFill
                  style={{
                    transform: showColorFace ? "scaleX(-1)" : undefined,
                    filter: showColorFace
                      ? undefined
                      : "grayscale(1) contrast(1.18)",
                  }}
                >
                  <MediaFill rawUrl={photo5} alt="Turning Page Photo 5" />
                </AbsoluteFill>
              </div>
            )}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // --- PART B: CUSTOM CTA TEXT + 5 POP-UP SMARTPHONES + WHITE FLASH + GOLDEN BOKEH (f57..176) ---
  const cleanCta = ctaText.trim();
  const hasCta = cleanCta.length > 0;
  const ctaFontSize =
    cleanCta.length <= 12 ? 96 : cleanCta.length <= 22 ? 72 : 56;
  const ctaEchoFontSize = ctaFontSize + 6;

  const textOpacity = hasCta
    ? interpolate(f, [57, 69, 134, 142], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const echoPulse = interpolate(f, [60, 74, 88, 102], [1.0, 1.24, 1.06, 1.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const echoOpacity = hasCta
    ? interpolate(f, [60, 70, 95, 110], [0, 0.34, 0.2, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // 5 Staggered Pop-Up Smartphones (global 19.7s – 20.8s => local f100..138)
  const phones = [
    {
      start: 100,
      left: "-6%",
      top: "24%",
      rot: 14,
      w: 300,
      h: 520,
      shutterAt: 112,
    },
    {
      start: 106,
      left: "32%",
      top: "62%",
      rot: -4,
      w: 340,
      h: 560,
      shutterAt: 118,
    },
    {
      start: 110,
      left: "66%",
      top: "10%",
      rot: -16,
      w: 310,
      h: 530,
      shutterAt: 122,
    },
    {
      start: 115,
      left: "2%",
      top: "60%",
      rot: 12,
      w: 290,
      h: 500,
      shutterAt: 126,
    },
    {
      start: 119,
      left: "64%",
      top: "58%",
      rot: -12,
      w: 300,
      h: 520,
      shutterAt: 130,
    },
  ];

  // Blur + White Flash (local f137..149)
  const sceneBlur = interpolate(f, [136, 145], [0, 22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const whiteFlash = interpolate(f, [137, 146, 152], [0, 0.96, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Golden Anamorphic Bokeh Flare (local f147..164)
  const bokehOp = interpolate(f, [147, 153, 164], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Final Fade to Black (local f158..176)
  const finalBlackOp = interpolate(f, [158, 174], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* Main Scene Layer (blurs out at f136) */}
      <AbsoluteFill
        style={{
          filter:
            sceneBlur > 0.2 ? `blur(${sceneBlur.toFixed(1)}px)` : undefined,
        }}
      >
        {/* Crisp Full-Screen Photo 5 */}
        <AbsoluteFill
          style={{
            transform: `scale(${interpolate(f, [57, 140], [1.0, 1.07], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }).toFixed(4)})`,
          }}
        >
          <MediaFill rawUrl={photo5} alt="Photo 5 Finale" />
        </AbsoluteFill>

        {/* Subtle Dark Contrast Band for CTA Text */}
        {textOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(circle at center, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.12) 60%, transparent 100%)",
              opacity: textOpacity,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Centered Custom CTA Text + Pulsing Echo */}
        {textOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
              padding: "0 60px",
            }}
          >
            {echoOpacity > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  maxWidth: "880px",
                  color: "#FFFFFF",
                  fontSize: `${ctaEchoFontSize}px`,
                  fontWeight: 900,
                  fontFamily: "sans-serif",
                  letterSpacing: "0.08em",
                  textAlign: "center",
                  lineHeight: 1.06,
                  opacity: echoOpacity,
                  transform: `scale(${echoPulse.toFixed(3)})`,
                  wordBreak: "break-word",
                }}
              >
                {cleanCta}
              </div>
            )}
            <div
              style={{
                maxWidth: "880px",
                color: "#FFFFFF",
                fontSize: `${ctaFontSize}px`,
                fontWeight: 900,
                fontFamily: "sans-serif",
                letterSpacing: "0.08em",
                textAlign: "center",
                lineHeight: 1.06,
                opacity: textOpacity,
                textShadow:
                  "0 0 28px rgba(255,255,255,0.65), 0 12px 35px rgba(0,0,0,0.85)",
                wordBreak: "break-word",
              }}
            >
              {cleanCta}
            </div>
          </AbsoluteFill>
        )}

        {/* 5 Pop-Up Smartphone Camera Viewfinders */}
        {phones.map((ph, idx) => {
          const pop = interpolate(f, [ph.start, ph.start + 7], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.back(1.3)),
          });
          if (pop <= 0.01) return null;

          const shutterDarkness = interpolate(
            f,
            [ph.shutterAt, ph.shutterAt + 2, ph.shutterAt + 5],
            [0, 0.88, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: ph.left,
                top: ph.top,
                transform: `translateY(${(1 - pop) * 140}px) rotate(${ph.rot}deg) scale(${(0.72 + pop * 0.28).toFixed(3)})`,
                opacity: pop,
              }}
            >
              <SmartphoneViewfinder
                rawUrl={photo5}
                shutterDarkness={shutterDarkness}
                width={ph.w}
                height={ph.h}
              />
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Bright White Flash Wash */}
      {whiteFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: whiteFlash,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Golden Anamorphic Bokeh Lens Flare */}
      {bokehOp > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: bokehOp,
            pointerEvents: "none",
            background:
              "radial-gradient(circle at 30% 42%, rgba(253,224,71,0.75) 0%, transparent 32%), radial-gradient(circle at 72% 58%, rgba(134,239,172,0.58) 0%, transparent 28%), radial-gradient(circle at 52% 48%, rgba(251,191,36,0.68) 0%, transparent 45%)",
          }}
        >
          {/* Horizontal Anamorphic Flare Streak */}
          <div
            style={{
              position: "absolute",
              top: "49%",
              left: "-10%",
              right: "-10%",
              height: "18px",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.85) 30%, rgba(255,255,255,0.95) 50%, rgba(167,243,208,0.8) 70%, transparent 100%)",
              filter: "blur(8px)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Final Fade to Solid Black */}
      {finalBlackOp > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#000000",
            opacity: finalBlackOp,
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
export const ProductPromoComposition: React.FC<ProductPromoProps> = ({
  photos,
  introTitle = "PRODUCT PROMO",
  ctaText = "ORDER NOW",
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
            src={staticFile("audio/product promo.mp3")}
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

        {/* Phase 1: 5-Panel Collage Intro & Custom Title (0.0s – 4.33s) */}
        <Sequence from={0} durationInFrames={130}>
          <Phase1CollageIntro photos={resolvedPhotos} introTitle={introTitle} />
        </Sequence>

        {/* Phase 2: Dual B&W-to-Color Reveal — Photo 2 (4.33s – 6.33s) */}
        <Sequence from={130} durationInFrames={60}>
          <Phase2LayeredReveal rawUrl={resolvedPhotos[1]} />
        </Sequence>

        {/* Phase 3: Scrollable Thumbnail Gallery Sidebar (6.33s – 8.0s) */}
        <Sequence from={190} durationInFrames={50}>
          <Phase3GallerySidebar photos={resolvedPhotos} />
        </Sequence>

        {/* Phase 4: Tilted Card Slide — Photo 2 -> Photo 3 (8.0s – 10.23s) */}
        <Sequence from={240} durationInFrames={67}>
          <Phase4TiltedCardSlide
            photo2={resolvedPhotos[1]}
            photo3={resolvedPhotos[2]}
          />
        </Sequence>

        {/* Phase 5: Diagonal Color-Stripe Wipe — Photo 3 -> Photo 1 (10.23s – 12.93s) */}
        <Sequence from={307} durationInFrames={81}>
          <Phase5DiagonalStripeWipe
            photo3={resolvedPhotos[2]}
            photo1={resolvedPhotos[0]}
          />
        </Sequence>

        {/* Phase 6: 3D Floating Card Swarm — Photo 4 (12.93s – 16.23s) */}
        <Sequence from={388} durationInFrames={99}>
          <Phase6FloatingCards rawUrl={resolvedPhotos[3]} />
        </Sequence>

        {/* Phase 7: 3D Book-Page Flip + Custom CTA + Smartphones + Bokeh (16.23s – 22.13s) */}
        <Sequence from={487} durationInFrames={177}>
          <Phase7BookFlipAndOrderNow
            photo4={resolvedPhotos[3]}
            photo5={resolvedPhotos[4]}
            ctaText={ctaText}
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
