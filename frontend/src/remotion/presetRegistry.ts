import type React from "react";
import type { PhotoPresetEditorProps } from "../components/PhotoPresetEditor";
import { BEAT_SYNC_REGISTRY_ENTRIES } from "./beatSyncPresets";

export interface LoadedComposition {
  component: React.ComponentType<any>;
  getTotalFrames: (showOutro?: boolean, transition?: any) => number;
}

export interface PresetTextFieldConfig {
  key: string;
  label?: string;
  defaultValue: string;
  placeholder?: string;
  maxLength?: number;
  accent?: boolean;
  fullWidth?: boolean;
}

export interface PresetTextControlsConfig {
  heading: string;
  subtitle?: string;
  accentColor: "amber" | "fuchsia";
  columns?: 2 | 3;
  showReset?: boolean;
  fields: PresetTextFieldConfig[];
}

export interface PresetFeatureVideoConfig {
  defaultVideoUrl: string;
  heading: string;
  replaceLabel: string;
  uploadLabel: string;
  accentColor: "indigo" | "teal" | "violet";
}

export interface PresetRegistryEntry extends Omit<
  PhotoPresetEditorProps,
  | "templateId"
  | "component"
  | "getTotalFrames"
  | "extraInputProps"
  | "extraMediaControls"
> {
  load: () => Promise<LoadedComposition>;
  textControls?: PresetTextControlsConfig;
  featureVideo?: PresetFeatureVideoConfig;
}

export const PRESET_REGISTRY: Record<string, PresetRegistryEntry> = {
  "aise-kyun-trend": {
    compositionId: "AiseKyunComposition",
    load: () =>
      import("./AiseKyunComposition").then((m) => ({
        component: m.AiseKyunComposition,
        getTotalFrames: m.getAiseKyunTotalFrames,
      })),
    title: "Aise Kaise Splash",
    audioName: "ReelAudio-Aise.mp3",
    maxSlots: 11,
    isTrending: true,
    igCaption: "Aise Kaise Trend ✨",
  },
  beast: {
    compositionId: "BeastComposition",
    load: () =>
      import("./BeastComposition").then((m) => ({
        component: m.BeastComposition,
        getTotalFrames: m.getBeastTotalFrames,
      })),
    title: "Beast",
    audioName: "Beast.mp3",
    maxSlots: 12,
    slotLabels: [
      "1 • Middle Strip (0.2s)",
      "2 • Bottom Strip (1.0s)",
      "3 • Top Strip (1.6s)",
      "4 • Title Hold (4.1s)",
      "5 • B&W → Color (5.3s)",
      "6 • B&W → Color (6.6s)",
      "7 • B&W → Color (7.9s)",
      "8 • B&W → Color (9.2s)",
      "9 • B&W → Color (10.5s)",
      "10 • B&W → Color (11.8s)",
      "11 • B&W → Color (13.0s)",
      "12 • Finale Drop (14.2s)",
    ],
    mediaType: "mixed",
    accept: "video/*,image/*",
    appendMediaHash: true,
    isTrending: true,
    igCaption: "Beast ⚡🎨",
    exportGradient: "from-amber-500 via-yellow-500 to-rose-600",
    textControls: {
      heading: "Intro Title Text (2.2s – 5.2s)",
      accentColor: "amber",
      columns: 3,
      showReset: true,
      fields: [
        {
          key: "titleLine1",
          defaultValue: "Life",
          placeholder: "Line 1 (Serif)",
        },
        {
          key: "titleLine2",
          defaultValue: "Is",
          placeholder: "Accent (Yellow)",
          accent: true,
        },
        {
          key: "titleLine3",
          defaultValue: "Color",
          placeholder: "Line 3 (Serif)",
        },
      ],
    },
  },
  "believe-yourself": {
    compositionId: "BelieveYourselfComposition",
    load: () =>
      import("./BelieveYourselfComposition").then((m) => ({
        component: m.BelieveYourselfComposition,
        getTotalFrames: m.getBelieveYourselfTotalFrames,
      })),
    title: "Believe yourself",
    audioName: "Believe yourself.mp3",
    maxSlots: 12,
    slotLabels: [
      "1 • 0.7s Teaser 1",
      "2 • 3.3s Teaser 2",
      "3 • 4.8s Teaser 3",
      "4 • 6.3s Teaser 4",
      "5 • 10.8s Beat Drop",
      "6 • 11.8s Beam Wipe",
      "7 • 12.3s Cut 7",
      "8 • 13.1s Cut 8",
      "9 • 13.6s & 16.8s",
      "10 • 14.5s Backdrop",
      "11 • 15.3s Box Pop",
      "12 • 17.3s Finale",
    ],
    isTrending: true,
    igCaption: "Believe yourself 🔥✨",
    exportGradient: "from-red-600 via-rose-600 to-amber-500",
  },
  "cheap-thrills": {
    compositionId: "CheapThrillsComposition",
    load: () =>
      import("./CheapThrillsComposition").then((m) => ({
        component: m.CheapThrillsComposition,
        getTotalFrames: m.getCheapThrillsTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-amber-500 via-orange-500 to-rose-600",
  },
  chellama: {
    compositionId: "ChellamaComposition",
    load: () =>
      import("./ChellamaComposition").then((m) => ({
        component: m.ChellamaComposition,
        getTotalFrames: m.getChellamaTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-amber-500 via-rose-500 to-fuchsia-600",
  },
  "chill-pulse": {
    compositionId: "ChillPulseComposition",
    load: () =>
      import("./ChillPulseComposition").then((m) => ({
        component: m.ChillPulseComposition,
        getTotalFrames: m.getChillPulseTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-purple-600 via-indigo-600 to-blue-600",
  },
  "cutest-person": {
    compositionId: "CutestPersonComposition",
    load: () =>
      import("./CutestPersonComposition").then((m) => ({
        component: m.CutestPersonComposition,
        getTotalFrames: m.getCutestPersonTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-blue-500 via-amber-500 to-rose-500",
  },
  "dance-monkey": {
    compositionId: "DanceMonkeyComposition",
    load: () =>
      import("./DanceMonkeyComposition").then((m) => ({
        component: m.DanceMonkeyComposition,
        getTotalFrames: m.getDanceMonkeyTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-amber-500 via-rose-500 to-fuchsia-600",
  },
  "flash-drop": {
    compositionId: "FlashDropComposition",
    load: () =>
      import("./FlashDropComposition").then((m) => ({
        component: m.FlashDropComposition,
        getTotalFrames: m.getFlashDropTotalFrames,
      })),
    title: "Flash Drop",
    audioName: "Flash Drop.mp3",
    maxSlots: 21,
    slotLabels: [
      "1 • Hero (5-Strip Drop)",
      "2 • 4.0s Cut",
      "3 • Strip 3 & 4.6s",
      "4 • 5.1s Cut",
      "5 • 5.5s Cut",
      "6 • Strip 2 & 5.9s",
      "7 • 6.2s Whip-Out",
      "8 • 6.7s Whip-In + Flash",
      "9 • 7.3s Cut",
      "10 • 7.8s Cut",
      "11 • Strip 4 & 8.4s",
      "12 • 8.7s Cut",
      "13 • Strip 5 & 9.2s",
      "14 • Strip 1 & 9.6s",
      "15 • 10.0s Cut",
      "16 • 10.5s Cut",
      "17 • 11.1s Cut",
      "18 • 11.6s Cut",
      "19 • 12.0s Cut",
      "20 • 12.4s Cut",
      "21 • 12.8s Finale",
    ],
    mediaType: "mixed",
    accept: "video/*,image/*",
    appendMediaHash: true,
    isTrending: true,
    igCaption: "Flash Drop ⚡✨",
    exportGradient: "from-amber-500 via-rose-500 to-indigo-600",
  },
  "frostlight-flicker": {
    compositionId: "FrostlightFlickerComposition",
    load: () =>
      import("./FrostlightFlickerComposition").then((m) => ({
        component: m.FrostlightFlickerComposition,
        getTotalFrames: m.getFrostlightFlickerTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-cyan-500 via-blue-600 to-indigo-600",
  },
  "grand-horizon-flow": {
    compositionId: "GrandHorizonFlowComposition",
    load: () =>
      import("./GrandHorizonFlowComposition").then((m) => ({
        component: m.GrandHorizonFlowComposition,
        getTotalFrames: m.getGrandHorizonTotalFrames,
      })),
    mediaType: "videos",
    mediaPropName: "videos",
    accept: "video/*",
    isTrending: false,
    exportGradient: "from-sky-500 via-indigo-600 to-purple-600",
  },
  "groove-swap": {
    compositionId: "GrooveSwapComposition",
    load: () =>
      import("./GrooveSwapComposition").then((m) => ({
        component: m.GrooveSwapComposition,
        getTotalFrames: m.getGrooveSwapTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-purple-600 via-fuchsia-600 to-pink-600",
  },
  "hindi-ishq-hai": {
    compositionId: "HindiIshqComposition",
    load: () =>
      import("./HindiIshqComposition").then((m) => ({
        component: m.HindiIshqComposition,
        getTotalFrames: m.getHindiIshqTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-amber-500 via-yellow-500 to-orange-600",
  },
  jaalakaari: {
    compositionId: "JaalakaariComposition",
    load: () =>
      import("./JaalakaariComposition").then((m) => ({
        component: m.JaalakaariComposition,
        getTotalFrames: m.getJaalakaariTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-amber-500 via-orange-500 to-rose-500",
  },
  lik: {
    compositionId: "LoveTodayComposition",
    load: () =>
      import("./LoveTodayComposition").then((m) => ({
        component: m.LoveTodayComposition,
        getTotalFrames: m.getLoveTodayTotalFrames,
      })),
    title: "LIK",
    audioName: "LIK.mp3",
    maxSlots: 9,
    isTrending: true,
    igCaption: "LIK ✨",
    exportGradient: "from-amber-500 via-rose-500 to-purple-600",
  },
  "minimal-cinematic": {
    compositionId: "MinimalCinematicComposition",
    load: () =>
      import("./MinimalCinematicComposition").then((m) => ({
        component: m.MinimalCinematicComposition,
        getTotalFrames: m.getMinimalCinematicTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-slate-700 via-indigo-600 to-purple-600",
  },
  "mixed-media-flow": {
    compositionId: "MixedMediaComposition",
    load: () =>
      import("./MixedMediaComposition").then((m) => ({
        component: m.MixedMediaComposition,
        getTotalFrames: m.getMixedMediaTotalFrames,
      })),
    title: "Mixed Media",
    audioName: "ReelAudio-7",
    maxSlots: 24,
    mediaType: "mixed",
    isTrending: false,
    igCaption: "Mixed Media Flow ✨",
    exportGradient: "from-indigo-600 via-purple-600 to-blue-600",
    featureVideo: {
      defaultVideoUrl: "/v1.mp4",
      heading: "Background Video (1 Clip)",
      replaceLabel: "Replace Background Video",
      uploadLabel: "Upload Background Video",
      accentColor: "indigo",
    },
  },
  "neeti-mullai": {
    compositionId: "NeetiMullaiComposition",
    load: () =>
      import("./NeetiMullaiComposition").then((m) => ({
        component: m.NeetiMullaiComposition,
        getTotalFrames: m.getNeetiMullaiTotalFrames,
      })),
    title: "Neeti Mullai",
    audioName: "Neeti Mullai.mp3",
    maxSlots: 4,
    slotLabels: [
      "1 • Clip 1 (0.0s)",
      "2 • Clip 2 (2.0s)",
      "3 • Clip 3 (5.0s)",
      "4 • Clip 4 (7.0s)",
    ],
    mediaType: "videos",
    accept: "video/*,image/*",
    appendMediaHash: true,
    isTrending: true,
    igCaption: "Neeti Mullai ✨",
    exportGradient: "from-amber-500 via-orange-500 to-rose-600",
  },
  "new-arrival-showcase": {
    compositionId: "NewArrivalShowcaseComposition",
    load: () =>
      import("./NewArrivalShowcaseComposition").then((m) => ({
        component: m.NewArrivalShowcaseComposition,
        getTotalFrames: m.getNewArrivalShowcaseTotalFrames,
      })),
    title: "New Arrival Showcase",
    audioName: "new arrival showcase.mp3",
    maxSlots: 5,
    slotLabels: [
      "1 • Blurred BG & 3-Card Stack",
      "2 • Full-Screen Showcase 1",
      "3 • Cross-Dissolve Showcase 2",
      "4 • Dip-to-Black & Shop Now",
      "5 • Final Showcase & Blur Out",
    ],
    mediaType: "mixed",
    accept: "video/*,image/*",
    appendMediaHash: true,
    isTrending: true,
    igCaption: "New Arrival Showcase ✨🛍️",
    exportGradient: "from-purple-600 via-indigo-600 to-violet-600",
    textControls: {
      heading: "Custom Text Overlays",
      subtitle: "Leave blank to hide",
      accentColor: "amber",
      columns: 2,
      fields: [
        {
          key: "introTitle",
          label: "Intro Title (0:02)",
          defaultValue: "NEW ARRIVAL",
          placeholder: "NEW ARRIVAL",
          maxLength: 35,
        },
        {
          key: "introSubtitle",
          label: "Intro Subtitle (0:02)",
          defaultValue: "Luxury Collection",
          placeholder: "Luxury Collection",
          maxLength: 35,
        },
        {
          key: "ctaText",
          label: "Shop CTA Text (0:09 – 0:12)",
          defaultValue: "SHOP NOW!",
          placeholder: "SHOP NOW!",
          maxLength: 30,
          fullWidth: true,
        },
      ],
    },
  },
  othayadi: {
    compositionId: "OthayadiComposition",
    load: () =>
      import("./OthayadiComposition").then((m) => ({
        component: m.OthayadiComposition,
        getTotalFrames: m.getOthayadiTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-rose-500 via-pink-600 to-amber-500",
  },
  "pendulum-flow": {
    compositionId: "PendulumFlowComposition",
    load: () =>
      import("./PendulumFlowComposition").then((m) => ({
        component: m.PendulumFlowComposition,
        getTotalFrames: m.getPendulumTotalFrames,
      })),
    mediaType: "mixed",
    isTrending: false,
    exportGradient: "from-violet-600 via-indigo-600 to-blue-600",
    featureVideo: {
      defaultVideoUrl: "/v1.mp4",
      heading: "Background Video (1 Clip)",
      replaceLabel: "Replace Background Video",
      uploadLabel: "Upload Background Video",
      accentColor: "indigo",
    },
  },
  pixels: {
    compositionId: "PixelsComposition",
    load: () =>
      import("./PixelsComposition").then((m) => ({
        component: m.PixelsComposition,
        getTotalFrames: m.getPixelsTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-indigo-500 via-amber-500 to-rose-500",
  },
  "product-promo": {
    compositionId: "ProductPromoComposition",
    load: () =>
      import("./ProductPromoComposition").then((m) => ({
        component: m.ProductPromoComposition,
        getTotalFrames: m.getProductPromoTotalFrames,
      })),
    title: "Product Promo",
    audioName: "product promo.mp3",
    maxSlots: 5,
    slotLabels: [
      "1 • Intro Panel & Color Wipe",
      "2 • B&W Reveal & Gallery Hero",
      "3 • Gallery & Tilted Card Slide",
      "4 • 3D Floating Cards Showcase",
      "5 • Book Flip & Order Now Finale",
    ],
    mediaType: "mixed",
    accept: "video/*,image/*",
    appendMediaHash: true,
    isTrending: true,
    igCaption: "Product Promo 🎧🔥",
    exportGradient: "from-fuchsia-500 via-purple-600 to-cyan-500",
    textControls: {
      heading: "Custom Text Overlays",
      subtitle: "Leave blank to hide",
      accentColor: "fuchsia",
      columns: 2,
      fields: [
        {
          key: "introTitle",
          label: "Intro Title (0:02)",
          defaultValue: "PRODUCT PROMO",
          placeholder: "Add intro text...",
          maxLength: 40,
        },
        {
          key: "ctaText",
          label: "End CTA Text (0:19)",
          defaultValue: "ORDER NOW",
          placeholder: "Add text...",
          maxLength: 35,
        },
      ],
    },
  },
  "product-spotlight-ad": {
    compositionId: "ProductSpotlightAdComposition",
    load: () =>
      import("./ProductSpotlightAdComposition").then((m) => ({
        component: m.ProductSpotlightAdComposition,
        getTotalFrames: m.getProductSpotlightAdTotalFrames,
      })),
    title: "Product Spotlight Ad",
    audioName: "product spotlight ad.mp3",
    maxSlots: 5,
    slotLabels: [
      "1 • Grid Intro, 3-Strip & 3D Flip",
      "2 • Card Slide & Ghost Pulse",
      "3 • Collage & Spotlight Sweep",
      "4 • Mirrored Wipe & Color Split",
      "5 • 5-Card Fan & 3×3 Glitch",
    ],
    mediaType: "mixed",
    accept: "video/*,image/*",
    appendMediaHash: true,
    isTrending: true,
    igCaption: "Product Spotlight Ad ✨🔥",
    exportGradient: "from-amber-500 via-teal-500 to-cyan-600",
  },
  "rapid-photo-dump": {
    compositionId: "RapidPhotoDumpComposition",
    load: () =>
      import("./RapidPhotoDumpComposition").then((m) => ({
        component: m.RapidPhotoDumpComposition,
        getTotalFrames: m.getRapidPhotoDumpTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-indigo-600 via-purple-600 to-pink-600",
  },
  "retro-disco-shift": {
    compositionId: "RetroDiscoShiftComposition",
    load: () =>
      import("./RetroDiscoShiftComposition").then((m) => ({
        component: m.RetroDiscoShiftComposition,
        getTotalFrames: m.getRetroDiscoTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-fuchsia-600 via-purple-600 to-indigo-600",
  },
  "seamless-swap": {
    compositionId: "SeamlessSwapComposition",
    load: () =>
      import("./SeamlessSwapComposition").then((m) => ({
        component: m.SeamlessSwapComposition,
        getTotalFrames: m.getSeamlessSwapTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-purple-600 via-indigo-600 to-violet-600",
  },
  "serene-cinematic-drift": {
    compositionId: "SereneCinematicComposition",
    load: () =>
      import("./SereneCinematicComposition").then((m) => ({
        component: m.SereneCinematicComposition,
        getTotalFrames: m.getSereneCinematicTotalFrames,
      })),
    mediaType: "videos",
    mediaPropName: "videos",
    accept: "video/*",
    isTrending: false,
    exportGradient: "from-teal-500 via-cyan-600 to-indigo-600",
  },
  "shape-of-you": {
    compositionId: "ShapeOfYouComposition",
    load: () =>
      import("./ShapeOfYouComposition").then((m) => ({
        component: m.ShapeOfYouComposition,
        getTotalFrames: m.getShapeOfYouTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-amber-500 via-orange-500 to-rose-600",
  },
  "snow-drop-winter": {
    compositionId: "SnowDropWinterComposition",
    load: () =>
      import("./SnowDropWinterComposition").then((m) => ({
        component: m.SnowDropWinterComposition,
        getTotalFrames: m.getSnowDropWinterTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-sky-500 via-indigo-500 to-purple-600",
  },
  "speed-ramp-drift": {
    compositionId: "SpeedRampComposition",
    load: () =>
      import("./SpeedRampComposition").then((m) => ({
        component: m.SpeedRampComposition,
        getTotalFrames: m.getSpeedRampTotalFrames,
      })),
    isTrending: false,
    exportGradient: "from-indigo-600 via-violet-600 to-purple-600",
  },
  "speed-ramp-edit": {
    compositionId: "SpeedRampEditComposition",
    load: () =>
      import("./SpeedRampEditComposition").then((m) => ({
        component: m.SpeedRampEditComposition,
        getTotalFrames: m.getSpeedRampEditTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-rose-500 via-amber-500 to-indigo-600",
  },
  "tranquil-rush": {
    compositionId: "TranquilRushComposition",
    load: () =>
      import("./TranquilRushComposition").then((m) => ({
        component: m.TranquilRushComposition,
        getTotalFrames: m.getTranquilRushTotalFrames,
      })),
    mediaType: "mixed",
    isTrending: false,
    exportGradient: "from-teal-500 via-indigo-500 to-purple-600",
    featureVideo: {
      defaultVideoUrl: "/defaults/tranquil-rush/1.mp4",
      heading: "Intro / Feature Video (1 Clip)",
      replaceLabel: "Replace Video Clip",
      uploadLabel: "Upload Video Clip",
      accentColor: "teal",
    },
  },
  vacchindiamma: {
    compositionId: "VacchindiammaComposition",
    load: () =>
      import("./VacchindiammaComposition").then((m) => ({
        component: m.VacchindiammaComposition,
        getTotalFrames: m.getVacchindiammaTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-rose-500 via-amber-500 to-orange-500",
  },
  vazhithunaiye: {
    compositionId: "VazhithunaiyeComposition",
    load: () =>
      import("./VazhithunaiyeComposition").then((m) => ({
        component: m.VazhithunaiyeComposition,
        getTotalFrames: m.getVazhithunaiyeTotalFrames,
      })),
    isTrending: true,
    exportGradient: "from-amber-500 via-rose-500 to-pink-600",
  },
  "vibe-sync": {
    compositionId: "VibeSyncComposition",
    load: () =>
      import("./VibeSyncComposition").then((m) => ({
        component: m.VibeSyncComposition,
        getTotalFrames: m.getVibeSyncTotalFrames,
      })),
    mediaType: "mixed",
    isTrending: false,
    exportGradient: "from-violet-600 via-purple-600 to-fuchsia-600",
    featureVideo: {
      defaultVideoUrl: "/v1.mp4",
      heading: "Feature Video (1 Clip)",
      replaceLabel: "Replace Video Clip",
      uploadLabel: "Upload Video Clip",
      accentColor: "violet",
    },
  },
  ...BEAT_SYNC_REGISTRY_ENTRIES,
};
