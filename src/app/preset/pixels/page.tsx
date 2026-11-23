"use client";

import React from "react";
import {
  PixelsComposition,
  getPixelsTotalFrames,
} from "../../../remotion/PixelsComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="pixels"
      compositionId="PixelsComposition"
      component={PixelsComposition}
      getTotalFrames={getPixelsTotalFrames}
      isTrending
      exportGradient="from-indigo-500 via-amber-500 to-rose-500"
    />
  );
}
