"use client";

import React, { useState, useMemo } from "react";
import { Type } from "lucide-react";
import {
  ProductPromoComposition,
  getProductPromoTotalFrames,
} from "../../../remotion/ProductPromoComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";

const SLOT_BADGES = [
  "1 • Intro Panel & Color Wipe",
  "2 • B&W Reveal & Gallery Hero",
  "3 • Gallery & Tilted Card Slide",
  "4 • 3D Floating Cards Showcase",
  "5 • Book Flip & Order Now Finale",
];

export default function ProductPromoPresetPage() {
  const [introTitle, setIntroTitle] = useState("PRODUCT PROMO");
  const [ctaText, setCtaText] = useState("ORDER NOW");

  const extraInputProps = useMemo(
    () => ({ introTitle, ctaText }),
    [introTitle, ctaText],
  );

  const textControls = (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
          <Type className="w-3.5 h-3.5 text-fuchsia-600" />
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
            maxLength={40}
            placeholder="Add intro text..."
            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:border-fuchsia-400 transition-all"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-bold uppercase text-slate-500">
            End CTA Text (0:19)
          </label>
          <input
            type="text"
            value={ctaText}
            onChange={(e) => setCtaText(e.target.value)}
            maxLength={35}
            placeholder="Add text..."
            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:border-fuchsia-400 transition-all"
          />
        </div>
      </div>
    </div>
  );

  return (
    <PhotoPresetEditor
      templateId="product-promo"
      compositionId="ProductPromoComposition"
      component={ProductPromoComposition}
      getTotalFrames={getProductPromoTotalFrames}
      title="Product Promo"
      audioName="product promo.mp3"
      maxSlots={5}
      slotLabels={SLOT_BADGES}
      mediaType="mixed"
      accept="video/*,image/*"
      appendMediaHash
      isTrending
      igCaption="Product Promo 🎧🔥"
      exportGradient="from-fuchsia-500 via-purple-600 to-cyan-500"
      extraInputProps={extraInputProps}
      extraMediaControls={textControls}
    />
  );
}
