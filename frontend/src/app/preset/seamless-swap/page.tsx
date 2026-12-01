"use client";

import React from "react";
import {
  SeamlessSwapComposition,
  getSeamlessSwapTotalFrames,
} from "../../../remotion/SeamlessSwapComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="seamless-swap"
      compositionId="SeamlessSwapComposition"
      component={SeamlessSwapComposition}
      getTotalFrames={getSeamlessSwapTotalFrames}
      isTrending={false}
      exportGradient="from-purple-600 via-indigo-600 to-violet-600"
    />
  );
}
