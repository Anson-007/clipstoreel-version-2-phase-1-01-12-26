"use client";

import React from "react";
import {
  FlashDropComposition,
  getFlashDropTotalFrames,
} from "../../../remotion/FlashDropComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

const SLOT_BADGES = [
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
];

export default function FlashDropPresetPage() {
  return (
    <PhotoPresetEditor
      templateId="flash-drop"
      compositionId="FlashDropComposition"
      component={FlashDropComposition}
      getTotalFrames={getFlashDropTotalFrames}
      title="Flash Drop"
      audioName="Flash Drop.mp3"
      maxSlots={21}
      slotLabels={SLOT_BADGES}
      mediaType="mixed"
      accept="video/*,image/*"
      appendMediaHash
      isTrending
      igCaption="Flash Drop ⚡✨"
      exportGradient="from-amber-500 via-rose-500 to-indigo-600"
    />
  );
}
