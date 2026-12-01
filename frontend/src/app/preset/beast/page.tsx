"use client";

import React, { useState } from "react";
import {
  BeastComposition,
  getBeastTotalFrames,
} from "../../../remotion/BeastComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";
import { Type } from "lucide-react";

const SLOT_BADGES = [
  "1 • Middle Strip (0.2s)",
  "2 • Bottom Strip (1.0s)",
  "3 • Top Strip (1.6s)",
  "4 • Title Hold (4.1s)",
  "5 • B&W → Color (5.3s)",
  "6 • B&W → Color (6.6s)",
  "7 • B&W → Color (7.9s)",
  "8 • B&W → Color (9.2s)",
  "9 • B&W → Color (10.5s)",
  "10 • B&W → Color (11.8s)",
  "11 • B&W → Color (13.0s)",
  "12 • Finale Drop (14.2s)",
];

export default function BeastPresetPage() {
  const [titleLine1, setTitleLine1] = useState("Life");
  const [titleLine2, setTitleLine2] = useState("Is");
  const [titleLine3, setTitleLine3] = useState("Color");

  return (
    <PhotoPresetEditor
      templateId="beast"
      compositionId="BeastComposition"
      component={BeastComposition}
      getTotalFrames={getBeastTotalFrames}
      title="Beast"
      audioName="Beast.mp3"
      maxSlots={12}
      slotLabels={SLOT_BADGES}
      mediaType="mixed"
      accept="video/*,image/*"
      appendMediaHash
      isTrending
      igCaption="Beast ⚡🎨"
      exportGradient="from-amber-500 via-yellow-500 to-rose-600"
      extraInputProps={{
        titleLine1,
        titleLine2,
        titleLine3,
      }}
      extraMediaControls={
        <div className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
              <Type className="w-3.5 h-3.5 text-amber-600" /> Intro Title Text
              (2.2s – 5.2s)
            </span>
            <button
              type="button"
              onClick={() => {
                setTitleLine1("Life");
                setTitleLine2("Is");
                setTitleLine3("Color");
              }}
              className="text-[10px] font-bold text-amber-600 hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={titleLine1}
              onChange={(e) => setTitleLine1(e.target.value)}
              placeholder="Line 1 (Serif)"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500/20"
            />
            <input
              type="text"
              value={titleLine2}
              onChange={(e) => setTitleLine2(e.target.value)}
              placeholder="Accent (Yellow)"
              className="w-full rounded-lg border border-amber-200 bg-amber-50/40 px-2.5 py-1.5 text-xs font-bold text-amber-700 outline-none focus:ring-2 focus:ring-amber-500/20"
            />
            <input
              type="text"
              value={titleLine3}
              onChange={(e) => setTitleLine3(e.target.value)}
              placeholder="Line 3 (Serif)"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>
      }
    />
  );
}
