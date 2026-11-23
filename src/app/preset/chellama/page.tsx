"use client";

import React from "react";
import {
  ChellamaComposition,
  getChellamaTotalFrames,
} from "../../../remotion/ChellamaComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="chellama"
      compositionId="ChellamaComposition"
      component={ChellamaComposition}
      getTotalFrames={getChellamaTotalFrames}
      isTrending
      exportGradient="from-amber-500 via-rose-500 to-fuchsia-600"
    />
  );
}
