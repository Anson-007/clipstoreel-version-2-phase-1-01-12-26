"use client";

import React from "react";
import {
  SereneCinematicComposition,
  getSereneCinematicTotalFrames,
} from "../../../remotion/SereneCinematicComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function SereneCinematicPresetPage() {
  return (
    <PhotoPresetEditor
      templateId="serene-cinematic-drift"
      compositionId="SereneCinematicComposition"
      component={SereneCinematicComposition}
      getTotalFrames={getSereneCinematicTotalFrames}
      mediaType="videos"
      mediaPropName="videos"
      accept="video/*"
      isTrending={false}
      exportGradient="from-teal-500 via-cyan-600 to-indigo-600"
    />
  );
}
