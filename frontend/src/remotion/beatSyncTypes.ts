export type BeatMotionType =
  | "punch-in"
  | "punch-out"
  | "slow-zoom-in"
  | "slow-zoom-out"
  | "pan-left"
  | "pan-right"
  | "tilt-up"
  | "shake"
  | "pendulum"
  | "static";

export type BeatTransitionInType =
  | "cut"
  | "flash"
  | "fade"
  | "whip-up"
  | "whip-down"
  | "whip-left"
  | "whip-right"
  | "zoom-burst"
  | "glitch";

export type BeatFilterType =
  | "none"
  | "bw"
  | "bw-to-color"
  | "emerald-aura"
  | "crimson-noir"
  | "warm-film"
  | "golden-glow"
  | "cyber-tint";

export type BeatSplitLayout =
  | "full"
  | "vertical-2"
  | "vertical-3"
  | "horizontal-2"
  | "framed-card";

export interface BeatCutSpec {
  startFrame: number;
  endFrame: number;
  /** 0-based index into user uploaded slots (wraps cleanly if fewer slots) */
  slotIndex: number;
  motion?: BeatMotionType;
  transitionIn?: BeatTransitionInType;
  filter?: BeatFilterType;
  /** Optional split / collage layout for intro or chorus accents */
  layout?: BeatSplitLayout;
  /** Extra slot indices used when layout is vertical-2, vertical-3, or horizontal-2 */
  extraSlotIndices?: number[];
  /** Flash color when transitionIn === "flash" (or when flashOpacity > 0) */
  flashColor?: string;
  /** Override flash peak opacity (0 to 1) */
  flashOpacity?: number;
  /** Subtle colored radial aura pulse on this cut */
  auraColor?: string;
}

export type BeatTextStyle =
  | "cinematic-title"
  | "impact-slam"
  | "glitch-banner"
  | "minimal-pill"
  | "lower-third";

export interface BeatTextOverlaySpec {
  id: string;
  startFrame: number;
  endFrame: number;
  /** Optional key matching PresetTextFieldConfig.key for live user editing */
  textKey?: string;
  /** Fallback / default text if user hasn't customized or textKey is omitted */
  defaultText: string;
  /** Optional secondary line key */
  subTextKey?: string;
  defaultSubText?: string;
  style?: BeatTextStyle;
  accentColor?: string;
  positionY?: "top" | "center" | "bottom";
}

export interface BeatSyncPresetSpec {
  id: string;
  compositionId: string;
  /** Relative path under /public (e.g. "audio/Doomsday1.mp3") OR full https:// Supabase URL */
  audioSrc: string;
  /** Total base frames at 30fps (excluding optional 5s Brand Outro) */
  baseDurationFrames: number;
  backgroundColor?: string;
  /** Default flash color across cuts (e.g. "#10B981" for Doomsday green) */
  defaultFlashColor?: string;
  /** Persistent subtle theme vignette / aura tint across the whole reel */
  themeAuraColor?: string;
  /** 0 to 1 strength for the persistent theme vignette */
  themeAuraOpacity?: number;
  /** Optional subtle CRT / film scanline texture */
  scanlines?: boolean;
  /** Fade-out frames at the very end of the base reel (0 = crisp cut) */
  endFadeOutFrames?: number;
  cuts: BeatCutSpec[];
  textOverlays?: BeatTextOverlaySpec[];
}

export interface TimestampPatternOptions {
  fps?: number;
  motions?: BeatMotionType[];
  transitions?: BeatTransitionInType[];
  filters?: BeatFilterType[];
  slotMap?: number[];
  flashColor?: string;
  auraColor?: string;
}

/**
 * Converts an array of beat timestamps in seconds (e.g. [0, 1.5, 3.0, 3.6, ...])
 * plus totalSeconds into frame-accurate BeatCutSpec entries.
 */
export function buildCutsFromTimestamps(
  timestampsSec: number[],
  totalSeconds: number,
  options: TimestampPatternOptions = {},
): BeatCutSpec[] {
  const fps = options.fps ?? 30;
  const totalFrames = Math.round(totalSeconds * fps);

  const motions: BeatMotionType[] = options.motions?.length
    ? options.motions
    : ["punch-in"];
  const transitions: BeatTransitionInType[] = options.transitions?.length
    ? options.transitions
    : ["cut"];
  const filters: BeatFilterType[] = options.filters?.length
    ? options.filters
    : ["none"];

  return timestampsSec.map((sec, idx) => {
    const startFrame = Math.round(sec * fps);
    const nextSec = timestampsSec[idx + 1];
    const endFrame =
      typeof nextSec === "number"
        ? Math.max(startFrame + 1, Math.round(nextSec * fps))
        : Math.max(startFrame + 1, totalFrames);

    return {
      startFrame,
      endFrame,
      slotIndex: options.slotMap ? (options.slotMap[idx] ?? idx) : idx,
      motion: motions[idx % motions.length],
      transitionIn: transitions[idx % transitions.length],
      filter: filters[idx % filters.length],
      flashColor: options.flashColor,
      auraColor: options.auraColor,
    };
  });
}
