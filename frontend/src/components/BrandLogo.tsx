"use client";

import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-9 sm:h-10",
  md: "h-10 sm:h-12",
  lg: "h-12 sm:h-14",
} as const;

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = "md",
  className = "",
}) => {
  return (
    <img
      src="/clipstoreel-logo.png"
      alt="Clips to Reel"
      className={`${SIZE_CLASSES[size]} w-auto object-contain select-none ${className}`}
    />
  );
};
