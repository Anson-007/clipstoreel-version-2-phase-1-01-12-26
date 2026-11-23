"use client";

import React from "react";
import {
  HindiIshqComposition,
  getHindiIshqTotalFrames,
} from "../../../remotion/HindiIshqComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="hindi-ishq-hai"
      compositionId="HindiIshqComposition"
      component={HindiIshqComposition}
      getTotalFrames={getHindiIshqTotalFrames}
      isTrending
      exportGradient="from-amber-500 via-yellow-500 to-orange-600"
    />
  );
}
