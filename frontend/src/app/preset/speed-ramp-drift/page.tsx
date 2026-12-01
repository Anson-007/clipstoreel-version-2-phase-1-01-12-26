"use client";

import React from "react";
import {
  SpeedRampComposition,
  getSpeedRampTotalFrames,
} from "../../../remotion/SpeedRampComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="speed-ramp-drift"
      compositionId="SpeedRampComposition"
      component={SpeedRampComposition}
      getTotalFrames={getSpeedRampTotalFrames}
      isTrending={false}
      exportGradient="from-indigo-600 via-violet-600 to-purple-600"
    />
  );
}
