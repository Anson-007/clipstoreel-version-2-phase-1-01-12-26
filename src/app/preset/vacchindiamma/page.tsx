"use client";

import React from "react";
import {
  VacchindiammaComposition,
  getVacchindiammaTotalFrames,
} from "../../../remotion/VacchindiammaComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="vacchindiamma"
      compositionId="VacchindiammaComposition"
      component={VacchindiammaComposition}
      getTotalFrames={getVacchindiammaTotalFrames}
      isTrending
      exportGradient="from-rose-500 via-amber-500 to-orange-500"
    />
  );
}
