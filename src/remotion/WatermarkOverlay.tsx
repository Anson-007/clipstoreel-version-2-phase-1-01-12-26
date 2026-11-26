"use client";

import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

interface WatermarkOverlayProps {
  text?: string;
}

export const WatermarkOverlay: React.FC<WatermarkOverlayProps> = ({
  text = "clipstoreel",
}) => {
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
          top: Math.round(145 * scale),
          right: Math.round(42 * scale),
          display: "flex",
          alignItems: "center",
          gap: Math.round(10 * scale),
          padding: `${Math.round(10 * scale)}px ${Math.round(20 * scale)}px`,
          borderRadius: Math.round(999 * scale),
          backgroundColor: "rgba(15, 23, 42, 0.36)",
          border: `${Math.max(1, Math.round(1.5 * scale))}px solid rgba(255, 255, 255, 0.22)`,
          boxShadow: `0 ${Math.round(6 * scale)}px ${Math.round(20 * scale)}px rgba(0, 0, 0, 0.28)`,
        }}
      >
        <div
          style={{
            width: Math.round(22 * scale),
            height: Math.round(22 * scale),
            borderRadius: Math.round(6 * scale),
            background: "linear-gradient(135deg, #9333ea 0%, #6366f1 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.9,
          }}
        >
          <div
            style={{
              width: 0,
              height: 0,
              marginLeft: Math.round(2 * scale),
              borderTop: `${Math.round(5 * scale)}px solid transparent`,
              borderBottom: `${Math.round(5 * scale)}px solid transparent`,
              borderLeft: `${Math.round(8 * scale)}px solid #ffffff`,
            }}
          />
        </div>
        <span
          style={{
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontSize: Math.round(26 * scale),
            fontWeight: 800,
            letterSpacing: `${(0.4 * scale).toFixed(2)}px`,
            color: "rgba(255, 255, 255, 0.85)",
            textShadow: `0 ${Math.round(2 * scale)}px ${Math.round(8 * scale)}px rgba(0, 0, 0, 0.45)`,
            lineHeight: 1,
          }}
        >
          {text}
        </span>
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
      {showWatermark && <WatermarkOverlay text="clipstoreel" />}
    </AbsoluteFill>
  );
};
