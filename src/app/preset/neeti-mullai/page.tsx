"use client";

import React from "react";
import {
  NeetiMullaiComposition,
  getNeetiMullaiTotalFrames,
} from "../../../remotion/NeetiMullaiComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

const SLOT_BADGES = [
  "1 • Clip 1 (0.0s)",
  "2 • Clip 2 (2.0s)",
  "3 • Clip 3 (5.0s)",
  "4 • Clip 4 (7.0s)",
];

export default function NeetiMullaiPresetPage() {
  return (
    <PhotoPresetEditor
      templateId="neeti-mullai"
      compositionId="NeetiMullaiComposition"
      component={NeetiMullaiComposition}
      getTotalFrames={getNeetiMullaiTotalFrames}
      title="Neeti Mullai"
      audioName="Neeti Mullai.mp3"
      maxSlots={4}
      slotLabels={SLOT_BADGES}
      mediaType="videos"
      accept="video/*,image/*"
      appendMediaHash
      isTrending
      igCaption="Neeti Mullai ✨"
      exportGradient="from-amber-500 via-orange-500 to-rose-600"
    />
  );
}
