"use client";

import React from "react";
import {
  AiseKyunComposition,
  getAiseKyunTotalFrames,
} from "../../../remotion/AiseKyunComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function AiseKyunPresetPage() {
  return (
    <PhotoPresetEditor
      templateId="aise-kyun-trend"
      compositionId="AiseKyunComposition"
      component={AiseKyunComposition}
      getTotalFrames={getAiseKyunTotalFrames}
      title="Aise Kaise Splash"
      audioName="ReelAudio-Aise.mp3"
      maxSlots={11}
      isTrending
      igCaption="Aise Kaise Trend ✨"
    />
  );
}
