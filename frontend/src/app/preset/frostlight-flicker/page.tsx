"use client";

import React from "react";
import {
  FrostlightFlickerComposition,
  getFrostlightFlickerTotalFrames,
} from "../../../remotion/FrostlightFlickerComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="frostlight-flicker"
      compositionId="FrostlightFlickerComposition"
      component={FrostlightFlickerComposition}
      getTotalFrames={getFrostlightFlickerTotalFrames}
      isTrending={false}
      exportGradient="from-cyan-500 via-blue-600 to-indigo-600"
    />
  );
}
