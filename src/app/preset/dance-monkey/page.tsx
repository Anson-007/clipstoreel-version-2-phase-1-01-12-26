"use client";

import React from "react";
import {
  DanceMonkeyComposition,
  getDanceMonkeyTotalFrames,
} from "../../../remotion/DanceMonkeyComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="dance-monkey"
      compositionId="DanceMonkeyComposition"
      component={DanceMonkeyComposition}
      getTotalFrames={getDanceMonkeyTotalFrames}
      isTrending
      exportGradient="from-amber-500 via-rose-500 to-fuchsia-600"
    />
  );
}
