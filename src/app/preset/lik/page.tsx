"use client";

import React from "react";
import {
  LoveTodayComposition,
  getLoveTodayTotalFrames,
} from "../../../remotion/LoveTodayComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="lik"
      compositionId="LoveTodayComposition"
      component={LoveTodayComposition}
      getTotalFrames={getLoveTodayTotalFrames}
      title="LIK"
      audioName="LIK.mp3"
      maxSlots={9}
      isTrending
      igCaption="LIK ✨"
      exportGradient="from-amber-500 via-rose-500 to-purple-600"
    />
  );
}
