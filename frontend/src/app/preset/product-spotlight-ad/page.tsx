"use client";

import React from "react";
import {
  ProductSpotlightAdComposition,
  getProductSpotlightAdTotalFrames,
} from "../../../remotion/ProductSpotlightAdComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

const SLOT_BADGES = [
  "1 • Grid Intro, 3-Strip & 3D Flip",
  "2 • Card Slide & Ghost Pulse",
  "3 • Collage & Spotlight Sweep",
  "4 • Mirrored Wipe & Color Split",
  "5 • 5-Card Fan & 3×3 Glitch",
];

export default function ProductSpotlightAdPresetPage() {
  return (
    <PhotoPresetEditor
      templateId="product-spotlight-ad"
      compositionId="ProductSpotlightAdComposition"
      component={ProductSpotlightAdComposition}
      getTotalFrames={getProductSpotlightAdTotalFrames}
      title="Product Spotlight Ad"
      audioName="product spotlight ad.mp3"
      maxSlots={5}
      slotLabels={SLOT_BADGES}
      mediaType="mixed"
      accept="video/*,image/*"
      appendMediaHash
      isTrending
      igCaption="Product Spotlight Ad ✨🔥"
      exportGradient="from-amber-500 via-teal-500 to-cyan-600"
    />
  );
}
