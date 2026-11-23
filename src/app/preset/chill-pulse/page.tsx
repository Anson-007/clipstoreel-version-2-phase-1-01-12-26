"use client";

import React from "react";
import {
  ChillPulseComposition,
  getChillPulseTotalFrames,
} from "../../../remotion/ChillPulseComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="chill-pulse"
      compositionId="ChillPulseComposition"
      component={ChillPulseComposition}
      getTotalFrames={getChillPulseTotalFrames}
      isTrending={false}
      exportGradient="from-purple-600 via-indigo-600 to-blue-600"
    />
  );
}
