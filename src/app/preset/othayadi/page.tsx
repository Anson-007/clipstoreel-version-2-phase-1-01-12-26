"use client";

import React from "react";
import {
  OthayadiComposition,
  getOthayadiTotalFrames,
} from "../../../remotion/OthayadiComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="othayadi"
      compositionId="OthayadiComposition"
      component={OthayadiComposition}
      getTotalFrames={getOthayadiTotalFrames}
      isTrending
      exportGradient="from-rose-500 via-pink-600 to-amber-500"
    />
  );
}
