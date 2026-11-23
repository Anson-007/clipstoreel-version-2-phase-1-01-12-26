"use client";

import React from "react";
import {
  CheapThrillsComposition,
  getCheapThrillsTotalFrames,
} from "../../../remotion/CheapThrillsComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="cheap-thrills"
      compositionId="CheapThrillsComposition"
      component={CheapThrillsComposition}
      getTotalFrames={getCheapThrillsTotalFrames}
      isTrending
      exportGradient="from-amber-500 via-orange-500 to-rose-600"
    />
  );
}
