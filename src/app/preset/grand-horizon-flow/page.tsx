"use client";

import React from "react";
import {
  GrandHorizonFlowComposition,
  getGrandHorizonTotalFrames,
} from "../../../remotion/GrandHorizonFlowComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function GrandHorizonFlowPresetPage() {
  return (
    <PhotoPresetEditor
      templateId="grand-horizon-flow"
      compositionId="GrandHorizonFlowComposition"
      component={GrandHorizonFlowComposition}
      getTotalFrames={getGrandHorizonTotalFrames}
      mediaType="videos"
      mediaPropName="videos"
      accept="video/*"
      isTrending={false}
      exportGradient="from-sky-500 via-indigo-600 to-purple-600"
    />
  );
}
