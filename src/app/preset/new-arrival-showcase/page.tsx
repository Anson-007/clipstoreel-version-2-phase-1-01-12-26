"use client";

import React, { useState, useMemo } from "react";
import { Type } from "lucide-react";
import {
  NewArrivalShowcaseComposition,
  getNewArrivalShowcaseTotalFrames,
} from "../../../remotion/NewArrivalShowcaseComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

const SLOT_BADGES = [
  "1 • Blurred BG & 3-Card Stack",
  "2 • Full-Screen Showcase 1",
  "3 • Cross-Dissolve Showcase 2",
  "4 • Dip-to-Black & Shop Now",
  "5 • Final Showcase & Blur Out",
];

export default function NewArrivalShowcasePresetPage() {
  const [introTitle, setIntroTitle] = useState("NEW ARRIVAL");
  const [introSubtitle, setIntroSubtitle] = useState("Luxury Collection");
  const [ctaText, setCtaText] = useState("SHOP NOW!");

  const extraInputProps = useMemo(
    () => ({ introTitle, introSubtitle, ctaText }),
    [introTitle, introSubtitle, ctaText],
  );

  const textControls = (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
          <Type className="w-3.5 h-3.5 text-amber-600" />
          Custom Text Overlays
        </span>
        <span className="text-[9px] font-medium text-slate-400">
          Leave blank to hide
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase text-slate-500">
            Intro Title (0:02)
          </label>
          <input
            type="text"
            value={introTitle}
            onChange={(e) => setIntroTitle(e.target.value)}
            maxLength={35}
            placeholder="NEW ARRIVAL"
            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase text-slate-500">
            Intro Subtitle (0:02)
          </label>
          <input
            type="text"
            value={introSubtitle}
            onChange={(e) => setIntroSubtitle(e.target.value)}
            maxLength={35}
            placeholder="Luxury Collection"
            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[9px] font-bold uppercase text-slate-500">
          Shop CTA Text (0:09 – 0:12)
        </label>
        <input
          type="text"
          value={ctaText}
          onChange={(e) => setCtaText(e.target.value)}
          maxLength={30}
          placeholder="SHOP NOW!"
          className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all"
        />
      </div>
    </div>
  );

  return (
    <PhotoPresetEditor
      templateId="new-arrival-showcase"
      compositionId="NewArrivalShowcaseComposition"
      component={NewArrivalShowcaseComposition}
      getTotalFrames={getNewArrivalShowcaseTotalFrames}
      title="New Arrival Showcase"
      audioName="new arrival showcase.mp3"
      maxSlots={5}
      slotLabels={SLOT_BADGES}
      mediaType="mixed"
      accept="video/*,image/*"
      appendMediaHash
      isTrending
      igCaption="New Arrival Showcase ✨🛍️"
      exportGradient="from-purple-600 via-indigo-600 to-violet-600"
      extraInputProps={extraInputProps}
      extraMediaControls={textControls}
    />
  );
}
