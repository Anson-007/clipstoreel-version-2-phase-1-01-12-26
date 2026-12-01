"use client";

import React from "react";
import {
  MinimalCinematicComposition,
  getMinimalCinematicTotalFrames,
} from "../../../remotion/MinimalCinematicComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="minimal-cinematic"
      compositionId="MinimalCinematicComposition"
      component={MinimalCinematicComposition}
      getTotalFrames={getMinimalCinematicTotalFrames}
      isTrending={false}
      exportGradient="from-slate-700 via-indigo-600 to-purple-600"
    />
  );
}
