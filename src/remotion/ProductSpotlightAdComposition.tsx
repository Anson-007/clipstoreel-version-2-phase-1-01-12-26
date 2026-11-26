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

interface ProductSpotlightAdProps {
  photos: string[]; // Accepts 5 Photos and/or Short Video Clips
  showOutro?: boolean;
  muteAudio?: boolean;
  outroData?: OutroProps & { transitionType?: OutroTransitionType };
}

export const CONTENT_END_FRAME = 606; // 20.2s — end of Segment 5 fade to black
export const BASE_DURATION = 666; // 22.2s @ 30 FPS (includes built-in 2s dark outro when Brand Outro is off)
export const OUTRO_DURATION = 150; // 5.0s custom Brand Outro
const TRANSITION_FRAMES = 25;

export const getProductSpotlightAdTotalFrames = (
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
// SEGMENT 1: PHOTO 1 (Frames 0 – 156 | 00:00.0 – 00:05.2)
// Tilted Grid Zoom -> Full Hold -> 3-Strip Split -> Expand -> 3D Y-Axis Flip
// ============================================================================
const Segment1Photo1: React.FC<{ rawUrl: string | null }> = ({ rawUrl }) => {
  const f = useCurrentFrame(); // 0..155

  // 0..5: Solid black intro
  if (f < 4) {
    return <AbsoluteFill style={{ backgroundColor: "#000000" }} />;
  }

  // 4..29: Tilted 3x3 alternating Color/B&W grid sliding in, rotating & zooming into center tile
  if (f < 29) {
    const p = interpolate(f, [4, 29], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const gridScale = interpolate(p, [0, 0.55, 1], [0.55, 1.05, 3.05]);
    const gridRotate = interpolate(p, [0, 1], [-18, 0]);
    const gridTx = interpolate(p, [0, 1], [18, 0]);
    const gridTy = interpolate(p, [0, 1], [14, 0]);

    return (
      <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: "-100%",
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gridTemplateRows: "repeat(3, 1fr)",
            gap: "12px",
            transform: `translate(${gridTx}%, ${gridTy}%) rotate(${gridRotate}deg) scale(${gridScale})`,
          }}
        >
          {Array.from({ length: 9 }).map((_, idx) => {
            const isCenter = idx === 4;
            const isBW = !isCenter && idx % 2 === 1;
            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: "6px",
                  filter: isBW ? "grayscale(1) contrast(1.15)" : undefined,
                }}
              >
                <MediaFill rawUrl={rawUrl} alt={`Intro Tile ${idx + 1}`} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // 29..84: Full-screen color hold with subtle slow zoom-in
  if (f < 84) {
    const scale = interpolate(f, [29, 84], [1.0, 1.07], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${scale.toFixed(4)})` }}>
          <MediaFill rawUrl={rawUrl} alt="Photo 1 Hold" />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 84..90: B&W snap + crisp white horizontal center divider
  if (f < 90) {
    const lineWidth = interpolate(f, [84, 89], [0, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ backgroundColor: "#000000" }}>
        <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.15)" }}>
          <MediaFill rawUrl={rawUrl} alt="Photo 1 B&W Snap" />
        </AbsoluteFill>
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: `${(100 - lineWidth) / 2}%`,
            width: `${lineWidth}%`,
            height: "4px",
            backgroundColor: "#FFFFFF",
            transform: "translateY(-50%)",
          }}
        />
      </AbsoluteFill>
    );
  }

  // 90..135: 3-strip horizontal split (Top/Bottom B&W, Middle Color) -> Vertical expansion at 123..135
  if (f < 135) {
    const splitOpen = interpolate(f, [90, 95], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const expandP = interpolate(f, [123, 134], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });

    const topHeight = interpolate(expandP, [0, 1], [30 * splitOpen, 0]);
    const bottomHeight = interpolate(expandP, [0, 1], [30 * splitOpen, 0]);
    const midTop = topHeight;
    const midHeight = 100 - topHeight - bottomHeight;
    const driftScale = interpolate(f, [90, 123], [1.06, 1.12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const motionBlur = interpolate(f, [90, 92, 95], [0, 6, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
        {/* Top B&W Strip */}
        {topHeight > 0.5 && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: `${topHeight}%`,
              overflow: "hidden",
              borderBottom: "4px solid #FFFFFF",
              filter: `grayscale(1) contrast(1.15) ${motionBlur > 0.2 ? `blur(${motionBlur}px)` : ""}`,
            }}
          >
            <AbsoluteFill
              style={{
                transform: `scale(${driftScale}) translateY(14%)`,
              }}
            >
              <MediaFill rawUrl={rawUrl} alt="Top B&W Strip" />
            </AbsoluteFill>
          </div>
        )}

        {/* Middle Full-Color Strip */}
        <div
          style={{
            position: "absolute",
            top: `${midTop}%`,
            left: 0,
            right: 0,
            height: `${midHeight}%`,
            overflow: "hidden",
          }}
        >
          <AbsoluteFill
            style={{
              transform: `scale(${interpolate(expandP, [0, 1], [driftScale, 1.02])})`,
            }}
          >
            <MediaFill rawUrl={rawUrl} alt="Middle Color Strip" />
          </AbsoluteFill>
        </div>

        {/* Bottom B&W Strip */}
        {bottomHeight > 0.5 && (
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: `${bottomHeight}%`,
              overflow: "hidden",
              borderTop: "4px solid #FFFFFF",
              filter: `grayscale(1) contrast(1.15) ${motionBlur > 0.2 ? `blur(${motionBlur}px)` : ""}`,
            }}
          >
            <AbsoluteFill
              style={{
                transform: `scale(${driftScale}) translateY(-14%)`,
              }}
            >
              <MediaFill rawUrl={rawUrl} alt="Bottom B&W Strip" />
            </AbsoluteFill>
          </div>
        )}
      </AbsoluteFill>
    );
  }

  // 135..156: 3D Y-axis card flip over faded blurred background copy of Photo 1
  const flipP = interpolate(f, [135, 146], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const cardScale = interpolate(flipP, [0, 1], [1.0, 0.72]);
  const rotateY = interpolate(flipP, [0, 1], [0, 180]);
  const tiltZ = interpolate(flipP, [0, 1], [0, -3.5]);
  const borderWidth = interpolate(flipP, [0, 0.3, 1], [0, 10, 12]);
  const slideOutX = interpolate(f, [150, 156], [0, -110], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#111111",
        overflow: "hidden",
        perspective: "1200px",
      }}
    >
      {/* Faded Blurred Background */}
      <AbsoluteFill
        style={{
          transform: "scale(1.18)",
          filter: "blur(18px) brightness(0.65)",
          opacity: interpolate(flipP, [0, 0.4], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        <MediaFill rawUrl={rawUrl} alt="Photo 1 Blurred BG" />
      </AbsoluteFill>

      {/* 3D Flipped White-Bordered Card */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: `translateX(${slideOutX}%)`,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            border: `${borderWidth}px solid #FFFFFF`,
            borderRadius: `${interpolate(flipP, [0, 1], [0, 18])}px`,
            overflow: "hidden",
            boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
            transform: `scale(${cardScale}) rotateZ(${tiltZ}deg) rotateY(${rotateY}deg)`,
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 1 3D Card" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ============================================================================
// SEGMENT 2: PHOTO 2 (Frames 156 – 255 | 00:05.2 – 00:08.5)
// Card Slide-In -> Zoom Expansion -> Double-Exposure Ghost Pulse -> Hold
// ============================================================================
const Segment2Photo2: React.FC<{ rawUrl: string | null }> = ({ rawUrl }) => {
  const f = useCurrentFrame(); // 0 = global 156, 99 = global 255

  const slideInX = interpolate(f, [0, 7], [105, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Expand card to full screen at local frames 15..22 (global 171..178)
  const expandP = interpolate(f, [15, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const cardScale = interpolate(expandP, [0, 1], [0.74, 1.0]);
  const cardTilt = interpolate(expandP, [0, 1], [2.5, 0]);
  const borderWidth = interpolate(expandP, [0, 1], [12, 0]);
  const radius = interpolate(expandP, [0, 1], [18, 0]);

  // Double-exposure ghost zoom pulse at local frames 21..35 (global 177..191)
  const ghostOpacity = interpolate(f, [21, 25, 35], [0, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ghostScale = interpolate(f, [21, 35], [1.26, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Subtle drift during hold (local 35..99)
  const holdScale = interpolate(f, [22, 99], [1.0, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slow cross-dissolve out at local frames 72..99 (global 228..255)
  const fadeOut = interpolate(f, [72, 99], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fadeOut, overflow: "hidden" }}>
      {/* Faded Blurred BG behind card */}
      {expandP < 0.99 && (
        <AbsoluteFill
          style={{
            transform: "scale(1.18)",
            filter: "blur(18px) brightness(0.75)",
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 2 Blurred BG" />
        </AbsoluteFill>
      )}

      {/* Foreground Card -> Full Screen */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: `translateX(${slideInX}%)`,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            border: `${borderWidth}px solid #FFFFFF`,
            borderRadius: `${radius}px`,
            overflow: "hidden",
            boxShadow:
              expandP < 0.9 ? "0 24px 60px rgba(0,0,0,0.4)" : undefined,
            transform: `scale(${(cardScale * holdScale).toFixed(4)}) rotate(${cardTilt}deg)`,
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 2 Main" />
        </div>
      </AbsoluteFill>

      {/* Double-Exposure Ghost Overlay */}
      {ghostOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: ghostOpacity,
            transform: `scale(${ghostScale.toFixed(4)})`,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 2 Ghost Pulse" />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SEGMENT 3: PHOTO 3 (Frames 228 – 357 | 00:07.6 – 00:11.9)
// Cross-Dissolve In -> Radial Zoom Blur -> 5-Tile Collage -> Spotlight Sweep -> Flash -> B&W
// ============================================================================
const Segment3Photo3: React.FC<{ rawUrl: string | null }> = ({ rawUrl }) => {
  const f = useCurrentFrame(); // 0 = global 228, 27 = global 255, 129 = global 357

  // Fade in under Photo 2 from local 0..27 (global 228..255)
  const fadeIn = interpolate(f, [0, 27], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 0..39 (global 228..267): Clean color hold
  if (f < 39) {
    const scale = interpolate(f, [0, 39], [1.04, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ opacity: fadeIn, overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${scale.toFixed(4)})` }}>
          <MediaFill rawUrl={rawUrl} alt="Photo 3 Hold" />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 39..54 (global 267..282): B&W snap -> Radial zoom-blur burst
  if (f < 54) {
    const burst = interpolate(f, [41, 48, 54], [0, 1, 0.3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            filter: `grayscale(1) contrast(1.2) blur(${(burst * 8).toFixed(1)}px)`,
            transform: `scale(${(1 + burst * 0.14).toFixed(3)})`,
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 3 Radial Base" />
        </AbsoluteFill>
        {[1.18, 1.34, 1.52].map((sc, i) => (
          <AbsoluteFill
            key={i}
            style={{
              opacity: burst * (0.32 - i * 0.08),
              transform: `scale(${sc})`,
              filter: `grayscale(0.7) blur(${6 + i * 4}px)`,
              pointerEvents: "none",
            }}
          >
            <MediaFill rawUrl={rawUrl} alt={`Radial Echo ${i}`} />
          </AbsoluteFill>
        ))}
      </AbsoluteFill>
    );
  }

  // 54..72 (global 282..300): Tilted 5-tile collage (Large B&W center + 4 color corners)
  if (f < 72) {
    const p = interpolate(f, [54, 62], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const collageScale = interpolate(f, [54, 72], [1.08, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const corners = [
      { top: "-6%", left: "-8%", rot: -10 },
      { top: "-6%", right: "-8%", rot: 10 },
      { bottom: "-6%", left: "-8%", rot: 8 },
      { bottom: "-6%", right: "-8%", rot: -8 },
    ];

    return (
      <AbsoluteFill style={{ backgroundColor: "#0A0A0A", overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: `rotate(-4deg) scale(${collageScale.toFixed(4)})`,
          }}
        >
          {/* Large B&W Center Panel */}
          <div
            style={{
              position: "absolute",
              top: "12%",
              left: "12%",
              right: "12%",
              bottom: "12%",
              border: "6px solid #FFFFFF",
              borderRadius: "12px",
              overflow: "hidden",
              filter: "grayscale(1) contrast(1.2)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
            }}
          >
            <MediaFill rawUrl={rawUrl} alt="Collage Center B&W" />
          </div>

          {/* 4 Smaller Color Corner Crops */}
          {corners.map((c, idx) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                width: "42%",
                height: "32%",
                top: c.top,
                bottom: c.bottom,
                left: c.left,
                right: c.right,
                border: "5px solid #FFFFFF",
                borderRadius: "10px",
                overflow: "hidden",
                boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
                transform: `scale(${(0.75 + p * 0.25).toFixed(3)}) rotate(${c.rot}deg)`,
              }}
            >
              <MediaFill rawUrl={rawUrl} alt={`Collage Corner ${idx + 1}`} />
            </div>
          ))}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 72..84 (global 300..312): Radial zoom blur -> Bright yellow-white flash
  if (f < 84) {
    const flashOp = interpolate(f, [75, 79, 84], [0, 0.95, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const blurAmt = interpolate(f, [72, 78, 84], [10, 14, 2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: "scale(1.15)",
            filter: `blur(${blurAmt}px) brightness(1.3)`,
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 3 Flash Base" />
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            backgroundColor: "#FFF4B8",
            opacity: flashOp,
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  // 84..120 (global 312..348): Darkened Photo 3 + Sweeping/Rotating Bright Spotlight Band
  if (f < 120) {
    const bandTop = interpolate(f, [84, 92, 106, 120], [-25, 52, 54, 34], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    const bandRotate = interpolate(f, [104, 120], [0, -24], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
        {/* Dimmed Background Layer */}
        <AbsoluteFill style={{ filter: "brightness(0.28) contrast(1.1)" }}>
          <MediaFill rawUrl={rawUrl} alt="Photo 3 Dimmed" />
        </AbsoluteFill>

        {/* Bright Un-Dimmed Spotlight Band */}
        <div
          style={{
            position: "absolute",
            left: "-30%",
            right: "-30%",
            top: `${bandTop}%`,
            height: "28%",
            overflow: "hidden",
            transform: `rotate(${bandRotate}deg)`,
            boxShadow: "0 0 60px rgba(255,240,180,0.45)",
            borderTop: "2px solid rgba(255,255,255,0.4)",
            borderBottom: "2px solid rgba(255,255,255,0.4)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "18.75%",
              width: "62.5%",
              top: `${(-bandTop / 28) * 100}%`,
              height: `${(100 / 28) * 100}%`,
              transform: `rotate(${-bandRotate}deg)`,
              filter: "brightness(1.18) saturate(1.15)",
            }}
          >
            <MediaFill rawUrl={rawUrl} alt="Photo 3 Spotlight" />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 120..129 (global 348..357): Second bright yellow flash -> Hard snap to B&W
  const flash2 = interpolate(f, [120, 123, 126], [0.95, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.18)" }}>
        <MediaFill rawUrl={rawUrl} alt="Photo 3 B&W End" />
      </AbsoluteFill>
      {flash2 > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFF5C0",
            opacity: flash2,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SEGMENT 4: PHOTO 4 (Frames 357 – 475 | 00:11.9 – 00:15.8)
// Diagonal Multi-Panel Mirrored Wipe -> B&W Hold -> Rotating B&W/Color Split
// ============================================================================
const Segment4Photo4: React.FC<{
  prevUrl: string | null;
  rawUrl: string | null;
}> = ({ prevUrl, rawUrl }) => {
  const f = useCurrentFrame(); // 0 = global 357, 118 = global 475

  // 0..24 (global 357..381): Diagonal multi-panel mirrored wipe left -> right
  if (f < 24) {
    const wipe = interpolate(f, [0, 24], [0, 145], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    const bandWidth = 22;

    return (
      <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
        {/* Underlying Photo 3 in B&W */}
        <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.18)" }}>
          <MediaFill rawUrl={prevUrl} alt="Photo 3 Underneath" />
        </AbsoluteFill>

        {/* Clean Photo 4 B&W revealed behind wipe */}
        <AbsoluteFill
          style={{
            filter: "grayscale(1) contrast(1.12)",
            clipPath: `polygon(0 0, ${wipe}% 0, ${wipe - 28}% 100%, 0 100%)`,
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 4 B&W Reveal" />
        </AbsoluteFill>

        {/* Leading Slanted Mirrored Color Band */}
        <AbsoluteFill
          style={{
            transform: "scaleX(-1)",
            clipPath: `polygon(${100 - wipe}% 0, ${100 - (wipe - bandWidth)}% 0, ${100 - (wipe - bandWidth - 28)}% 100%, ${100 - (wipe - 28)}% 100%)`,
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 4 Mirrored Wipe Band" />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 24..33 (global 381..390): Full-screen B&W hold
  if (f < 33) {
    return (
      <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.12)" }}>
        <MediaFill rawUrl={rawUrl} alt="Photo 4 B&W Hold" />
      </AbsoluteFill>
    );
  }

  // 33..118 (global 390..475): Rotating diagonal Color / B&W split with sharp white divider line
  const angleDeg = interpolate(
    f,
    [33, 45, 78, 90, 118],
    [-40, 35, 130, 215, 225],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    },
  );
  // Subtle blur on color half around global 14.6s–15.2s (local 81..99)
  const colorBlur = interpolate(f, [78, 86, 98, 104], [0, 5, 5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      {/* Base B&W Layer */}
      <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.12)" }}>
        <MediaFill rawUrl={rawUrl} alt="Photo 4 B&W Base" />
      </AbsoluteFill>

      {/* Rotated Half-Plane Color Mask */}
      <div
        style={{
          position: "absolute",
          inset: "-60%",
          transform: `rotate(${angleDeg}deg)`,
          overflow: "hidden",
          clipPath: "inset(0 0 50% 0)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: "27.27%", // Inverse of -60% inset so inner image aligns 1:1 with canvas
            transform: `rotate(${-angleDeg}deg)`,
            filter:
              colorBlur > 0.2 ? `blur(${colorBlur.toFixed(1)}px)` : undefined,
          }}
        >
          <MediaFill rawUrl={rawUrl} alt="Photo 4 Color Split" />
        </div>
      </div>

      {/* Crisp White Split Line */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "-40%",
          right: "-40%",
          height: "3px",
          backgroundColor: "rgba(255,255,255,0.92)",
          boxShadow: "0 0 12px rgba(255,255,255,0.7)",
          transform: `translateY(-50%) rotate(${angleDeg}deg)`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// SEGMENT 5: PHOTO 5 (Frames 475 – 606 | 00:15.8 – 00:20.2)
// 5-Card Pop-Up Fan -> Hard Cut Full Screen -> 3x3 Shifting Glitch Grid -> Fade to Black
// ============================================================================
const Segment5Photo5: React.FC<{
  prevUrl: string | null;
  rawUrl: string | null;
}> = ({ prevUrl, rawUrl }) => {
  const f = useCurrentFrame(); // 0 = global 475, 131 = global 606

  // 0..46 (global 475..521): 4 fanned white-bordered cards + 5th center upright card over Photo 4
  if (f < 46) {
    const fanCards = [
      { start: 0, x: 24, y: 22, rot: 12 }, // bottom-right
      { start: 6, x: -24, y: 20, rot: -11 }, // bottom-left
      { start: 12, x: -22, y: -22, rot: 9 }, // top-left
      { start: 18, x: 22, y: -20, rot: -10 }, // top-right
    ];

    const centerPop = interpolate(f, [23, 30], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.back(1.4)),
    });
    const finalZoom = interpolate(f, [42, 46], [1, 1.48], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    });

    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        {/* Photo 4 Background */}
        <AbsoluteFill>
          <MediaFill rawUrl={prevUrl} alt="Photo 4 Under Fan" />
        </AbsoluteFill>

        {/* 4 Tilted Fanned Cards */}
        {fanCards.map((card, idx) => {
          const pop = interpolate(f, [card.start, card.start + 7], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.back(1.3)),
          });
          if (pop <= 0.01) return null;
          return (
            <AbsoluteFill
              key={idx}
              style={{
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  width: "58%",
                  height: "52%",
                  border: "10px solid #FFFFFF",
                  borderRadius: "14px",
                  overflow: "hidden",
                  boxShadow: "0 18px 45px rgba(0,0,0,0.45)",
                  transform: `translate(${card.x * pop}%, ${card.y * pop}%) rotate(${card.rot}deg) scale(${pop})`,
                }}
              >
                <MediaFill rawUrl={rawUrl} alt={`Fan Card ${idx + 1}`} />
              </div>
            </AbsoluteFill>
          );
        })}

        {/* 5th Upright Center Card */}
        {centerPop > 0.01 && (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                width: "68%",
                height: "66%",
                border: "12px solid #FFFFFF",
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "0 28px 70px rgba(0,0,0,0.55)",
                transform: `scale(${(centerPop * finalZoom).toFixed(4)})`,
              }}
            >
              <MediaFill rawUrl={rawUrl} alt="Center Card" />
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  }

  // 46..53 (global 521..528): Crisp full-screen hold
  if (f < 53) {
    return (
      <AbsoluteFill>
        <MediaFill rawUrl={rawUrl} alt="Photo 5 Full Screen" />
      </AbsoluteFill>
    );
  }

  // 53..131 (global 528..606): 3x3 shifting tile glitch grid + cyan flash peak -> fade to black
  const beatStep = Math.floor((f - 53) / 5);
  const fadeToBlack = interpolate(f, [120, 131], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cyanPeak = interpolate(f, [100, 108, 118], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: fadeToBlack }}>
        {Array.from({ length: 9 }).map((_, idx) => {
          const row = Math.floor(idx / 3);
          const col = idx % 3;

          // Deterministic beat-synced micro offsets per tile
          const hash =
            Math.sin((idx + 1) * 12.9898 + beatStep * 78.233) * 43758.5453;
          const rand = hash - Math.floor(hash);
          const dx = (rand - 0.5) * 6.5;
          const dy = (((idx * 7 + beatStep * 3) % 5) - 2) * 2.2;
          const isUpperLeft = row < 2 && col < 2;
          const tileBright =
            1 + (rand > 0.72 ? 0.35 : 0) + (isUpperLeft ? cyanPeak * 0.65 : 0);

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${col * 33.333}%`,
                top: `${row * 33.333}%`,
                width: "33.5%",
                height: "33.5%",
                overflow: "hidden",
                filter: `brightness(${tileBright.toFixed(2)}) contrast(1.08)`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: "300%",
                  height: "300%",
                  left: `${-col * 100 + dx}%`,
                  top: `${-row * 100 + dy}%`,
                }}
              >
                <MediaFill rawUrl={rawUrl} alt={`Glitch Tile ${idx + 1}`} />
              </div>
              {isUpperLeft && cyanPeak > 0.05 && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: "#67E8F9",
                    opacity: cyanPeak * 0.42,
                    mixBlendMode: "screen",
                    pointerEvents: "none",
                  }}
                />
              )}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ============================================================================
// SEGMENT 6: DEFAULT BUILT-IN MINIMAL OUTRO (Frames 606 – 666 | 00:20.2 – 00:22.2)
// Shown only when user hasn't turned on the custom Brand Outro card
// ============================================================================
const BuiltInProductOutro: React.FC = () => {
  const f = useCurrentFrame(); // 0..60
  const brandOpacity = interpolate(f, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subY = interpolate(f, [10, 22], [110, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "18px",
      }}
    >
      <div
        style={{
          color: "#FFFFFF",
          fontSize: "64px",
          fontFamily: "Georgia, serif",
          letterSpacing: "0.14em",
          fontWeight: 400,
          opacity: brandOpacity,
          textAlign: "center",
          padding: "0 40px",
        }}
      >
        YOUR BRAND
      </div>
      <div style={{ overflow: "hidden", height: "38px" }}>
        <div
          style={{
            color: "rgba(255,255,255,0.78)",
            fontSize: "24px",
            fontFamily: "sans-serif",
            letterSpacing: "0.32em",
            fontWeight: 600,
            transform: `translateY(${subY}%)`,
          }}
        >
          PRODUCT NAME
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// MAIN COMPOSITION
// ============================================================================
export const ProductSpotlightAdComposition: React.FC<
  ProductSpotlightAdProps
> = ({ photos, showOutro = false, muteAudio = false, outroData }) => {
  const frame = useCurrentFrame();

  const transitionType = outroData?.transitionType || "cut";
  const overlapDur =
    showOutro && transitionType !== "cut" ? TRANSITION_FRAMES : 0;
  const outroStartFrame = CONTENT_END_FRAME - overlapDur;

  const getRawMediaAt = (index: number): string | null => {
    if (!photos || photos.length === 0) return null;
    return photos[index % photos.length];
  };

  const p1 = getRawMediaAt(0);
  const p2 = getRawMediaAt(1);
  const p3 = getRawMediaAt(2);
  const p4 = getRawMediaAt(3);
  const p5 = getRawMediaAt(4);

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
            src={staticFile("audio/product spotlight ad.mp3")}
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

        {/* Segment 1: Photo 1 (0.0s – 5.2s) */}
        <Sequence from={0} durationInFrames={156}>
          <Segment1Photo1 rawUrl={p1} />
        </Sequence>

        {/* Segment 3 fades in underneath Photo 2 from 7.6s – 8.5s, then holds to 11.9s */}
        <Sequence from={228} durationInFrames={129}>
          <Segment3Photo3 rawUrl={p3} />
        </Sequence>

        {/* Segment 2: Photo 2 (5.2s – 8.5s, cross-dissolves out over Segment 3) */}
        <Sequence from={156} durationInFrames={99}>
          <Segment2Photo2 rawUrl={p2} />
        </Sequence>

        {/* Segment 4: Photo 4 (11.9s – 15.8s) */}
        <Sequence from={357} durationInFrames={118}>
          <Segment4Photo4 prevUrl={p3} rawUrl={p4} />
        </Sequence>

        {/* Segment 5: Photo 5 (15.8s – 20.2s) */}
        <Sequence from={475} durationInFrames={131}>
          <Segment5Photo5 prevUrl={p4} rawUrl={p5} />
        </Sequence>

        {/* Segment 6: Built-In Minimal Brand Outro (20.2s – 22.2s) when custom Brand Outro is off */}
        {!showOutro && (
          <Sequence from={CONTENT_END_FRAME} durationInFrames={60}>
            <BuiltInProductOutro />
          </Sequence>
        )}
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
