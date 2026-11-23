"use client";

import React from "react";
import {
  GrooveSwapComposition,
  getGrooveSwapTotalFrames,
} from "../../../remotion/GrooveSwapComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="groove-swap"
      compositionId="GrooveSwapComposition"
      component={GrooveSwapComposition}
      getTotalFrames={getGrooveSwapTotalFrames}
      isTrending={false}
      exportGradient="from-purple-600 via-fuchsia-600 to-pink-600"
    />
  );
}
