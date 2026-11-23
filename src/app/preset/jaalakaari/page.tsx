"use client";

import React from "react";
import {
  JaalakaariComposition,
  getJaalakaariTotalFrames,
} from "../../../remotion/JaalakaariComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="jaalakaari"
      compositionId="JaalakaariComposition"
      component={JaalakaariComposition}
      getTotalFrames={getJaalakaariTotalFrames}
      isTrending
      exportGradient="from-amber-500 via-orange-500 to-rose-500"
    />
  );
}
