"use client";

import React from "react";
import {
  BelieveYourselfComposition,
  getBelieveYourselfTotalFrames,
} from "../../../remotion/BelieveYourselfComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

const SLOT_BADGES = [
  "1 • 0.7s Teaser 1",
  "2 • 3.3s Teaser 2",
  "3 • 4.8s Teaser 3",
  "4 • 6.3s Teaser 4",
  "5 • 10.8s Beat Drop",
  "6 • 11.8s Beam Wipe",
  "7 • 12.3s Cut 7",
  "8 • 13.1s Cut 8",
  "9 • 13.6s & 16.8s",
  "10 • 14.5s Backdrop",
  "11 • 15.3s Box Pop",
  "12 • 17.3s Finale",
];

export default function BelieveYourselfPresetPage() {
  return (
    <PhotoPresetEditor
      templateId="believe-yourself"
      compositionId="BelieveYourselfComposition"
      component={BelieveYourselfComposition}
      getTotalFrames={getBelieveYourselfTotalFrames}
      title="Believe yourself"
      audioName="Believe yourself.mp3"
      maxSlots={12}
      slotLabels={SLOT_BADGES}
      isTrending
      igCaption="Believe yourself 🔥✨"
      exportGradient="from-red-600 via-rose-600 to-amber-500"
    />
  );
}
