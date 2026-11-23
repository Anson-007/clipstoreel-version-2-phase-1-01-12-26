"use client";

import React from "react";
import {
  ShapeOfYouComposition,
  getShapeOfYouTotalFrames,
} from "../../../remotion/ShapeOfYouComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="shape-of-you"
      compositionId="ShapeOfYouComposition"
      component={ShapeOfYouComposition}
      getTotalFrames={getShapeOfYouTotalFrames}
      isTrending
      exportGradient="from-amber-500 via-orange-500 to-rose-600"
    />
  );
}
