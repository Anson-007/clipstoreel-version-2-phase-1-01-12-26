"use client";

import React from "react";
import {
  RetroDiscoShiftComposition,
  getRetroDiscoTotalFrames,
} from "../../../remotion/RetroDiscoShiftComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="retro-disco-shift"
      compositionId="RetroDiscoShiftComposition"
      component={RetroDiscoShiftComposition}
      getTotalFrames={getRetroDiscoTotalFrames}
      isTrending={false}
      exportGradient="from-fuchsia-600 via-purple-600 to-indigo-600"
    />
  );
}
