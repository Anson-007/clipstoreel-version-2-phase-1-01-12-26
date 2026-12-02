"use client";

import React from "react";
import { AbsoluteFill, Img, useVideoConfig } from "remotion";

export const WatermarkOverlay: React.FC = () => {
  const { width } = useVideoConfig();
  // Base design is 1080x1920; scales cleanly for 2K (1440) and 4K (2160)
  const scale = width / 1080;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          position: "absolute",
          bottom: Math.round(210 * scale),
          right: Math.round(64 * scale),
          opacity: 0.65,
        }}
      >
        <Img
          src="/clipstoreel-logo.png"
          alt="Clips to Reel"
          style={{
            height: Math.round(64 * scale),
            width: "auto",
            display: "block",
            objectFit: "contain",
            filter: `drop-shadow(0 0 ${Math.round(6 * scale)}px rgba(255, 255, 255, 0.35))`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

interface WatermarkedFrameProps {
  showWatermark: boolean;
  children: React.ReactNode;
}

export const WatermarkedFrame: React.FC<WatermarkedFrameProps> = ({
  showWatermark,
  children,
}) => {
  return (
    <AbsoluteFill>
      {children}
      {showWatermark && <WatermarkOverlay />}
    </AbsoluteFill>
  );
};
