import type { LoadedComposition, PresetRegistryEntry } from "./presetRegistry";
import type { BeatSyncPresetSpec } from "./beatSyncTypes";

export function createBeatSyncRegistryEntry(
  spec: BeatSyncPresetSpec,
  editorConfig: Omit<PresetRegistryEntry, "compositionId" | "load">,
): PresetRegistryEntry {
  let cached: Promise<LoadedComposition> | null = null;

  return {
    compositionId: spec.compositionId,
    load: () => {
      if (!cached) {
        cached = import("./BeatSyncComposition").then((m) => ({
          component: m.createBeatSyncComponent(spec),
          getTotalFrames: (showOutro = false, transition = "cut") =>
            m.getBeatSyncTotalFrames(
              spec.baseDurationFrames,
              showOutro,
              transition,
            ),
        }));
      }
      return cached;
    },
    ...editorConfig,
  };
}

let cachedBurnTheShips: Promise<LoadedComposition> | null = null;
let cachedMarvelRush: Promise<LoadedComposition> | null = null;

export const BEAT_SYNC_REGISTRY_ENTRIES: Record<string, PresetRegistryEntry> = {
  "burn-the-ships": {
    compositionId: "BurnTheShipsComposition",
    load: () => {
      if (!cachedBurnTheShips) {
        cachedBurnTheShips = import("./BurnTheShipsComposition").then((m) => ({
          component: m.BurnTheShipsComposition,
          getTotalFrames: m.getBurnTheShipsTotalFrames,
        }));
      }
      return cachedBurnTheShips;
    },
    title: "Burn The Ships",
    audioName: "Burn The Ships.mp3",
    maxSlots: 2,
    slotLabels: [
      "1 • Burn The Ships Hero (5.3s)",
      "2 • Clock-Tick Ending (14.7s)",
    ],
    mediaType: "mixed",
    accept: "video/*,image/*",
    appendMediaHash: true,
    isTrending: true,
    igCaption: "Burn The Ships ⚡",
    exportGradient: "from-emerald-600 via-teal-600 to-slate-900",
    textControls: {
      heading: "Cinematic Serif Overlays",
      accentColor: "amber",
      columns: 3,
      showReset: true,
      fields: [
        {
          key: "word1",
          label: "Word 1 (5.3s)",
          defaultValue: "BURN",
          placeholder: "BURN",
          maxLength: 14,
        },
        {
          key: "word2",
          label: "Word 2 (7.8s)",
          defaultValue: "THE",
          placeholder: "THE",
          maxLength: 14,
        },
        {
          key: "word3",
          label: "Word 3 (10.8s)",
          defaultValue: "SHIPS",
          placeholder: "SHIPS",
          maxLength: 14,
          accent: true,
        },
        {
          key: "introLine",
          label: "Intro Sentence (5 words · 0.0s – 5.3s)",
          defaultValue: "If You Are So Sure",
          placeholder: "If You Are So Sure",
          maxLength: 45,
          fullWidth: true,
        },
      ],
    },
  },
  "marvel-rush": {
    compositionId: "MarvelRushComposition",
    load: () => {
      if (!cachedMarvelRush) {
        cachedMarvelRush = import("./MarvelRushComposition").then((m) => ({
          component: m.MarvelRushComposition,
          getTotalFrames: m.getMarvelRushTotalFrames,
        }));
      }
      return cachedMarvelRush;
    },
    title: "Marvel Rush",
    audioName: "Marvel Rush.mp3",
    maxSlots: 16,
    slotLabels: [
      "1 • Drop Hit (5.3s)",
      "2 • Beat Cut (5.6s)",
      "3 • Whip Up (6.1s)",
      "4 • Pan Cut (6.6s)",
      "5 • Quick Flash (7.1s)",
      "6 • Bass Shake (7.5s)",
      "7 • Beat Cut (8.0s)",
      "8 • Glitch Snap (8.5s)",
      "9 • Flash Hit (8.8s)",
      "10 • Zoom Out (9.3s)",
      "11 • Whip Left (9.8s)",
      "12 • Quick Flash (10.3s)",
      "13 • Beat Cut (10.6s)",
      "14 • Glitch Snap (11.1s)",
      "15 • Build Shake (11.5s)",
      "16 • Finale Hold (12.0s)",
    ],
    mediaType: "mixed",
    accept: "video/*,image/*",
    appendMediaHash: true,
    isTrending: true,
    igCaption: "Marvel Rush ⚡🔥",
    exportGradient: "from-red-600 via-emerald-600 to-slate-900",
  },
};
