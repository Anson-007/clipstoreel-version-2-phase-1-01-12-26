"use client";

import React from "react";
import {
  VazhithunaiyeComposition,
  getVazhithunaiyeTotalFrames,
} from "../../../remotion/VazhithunaiyeComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

export default function PresetPage() {
  return (
    <PhotoPresetEditor
      templateId="vazhithunaiye"
      compositionId="VazhithunaiyeComposition"
      component={VazhithunaiyeComposition}
      getTotalFrames={getVazhithunaiyeTotalFrames}
      isTrending
      exportGradient="from-amber-500 via-rose-500 to-pink-600"
    />
  );
}
