"use client";

import React from "react";
import {
  SpeedRampEditComposition,
  getSpeedRampEditTotalFrames,
} from "../../../remotion/SpeedRampEditComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="speed-ramp-edit"
      compositionId="SpeedRampEditComposition"
      component={SpeedRampEditComposition}
      getTotalFrames={getSpeedRampEditTotalFrames}
      isTrending
      exportGradient="from-rose-500 via-amber-500 to-indigo-600"
    />
  );
}
