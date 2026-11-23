"use client";

import React from "react";
import {
  RapidPhotoDumpComposition,
  getRapidPhotoDumpTotalFrames,
} from "../../../remotion/RapidPhotoDumpComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="rapid-photo-dump"
      compositionId="RapidPhotoDumpComposition"
      component={RapidPhotoDumpComposition}
      getTotalFrames={getRapidPhotoDumpTotalFrames}
      isTrending={false}
      exportGradient="from-indigo-600 via-purple-600 to-pink-600"
    />
  );
}
