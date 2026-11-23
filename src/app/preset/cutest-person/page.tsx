"use client";

import React from "react";
import {
  CutestPersonComposition,
  getCutestPersonTotalFrames,
} from "../../../remotion/CutestPersonComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="cutest-person"
      compositionId="CutestPersonComposition"
      component={CutestPersonComposition}
      getTotalFrames={getCutestPersonTotalFrames}
      isTrending
      exportGradient="from-blue-500 via-amber-500 to-rose-500"
    />
  );
}
