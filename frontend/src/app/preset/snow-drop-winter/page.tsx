"use client";

import React from "react";
import {
  SnowDropWinterComposition,
  getSnowDropWinterTotalFrames,
} from "../../../remotion/SnowDropWinterComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="snow-drop-winter"
      compositionId="SnowDropWinterComposition"
      component={SnowDropWinterComposition}
      getTotalFrames={getSnowDropWinterTotalFrames}
      isTrending={false}
      exportGradient="from-sky-500 via-indigo-500 to-purple-600"
    />
  );
}
