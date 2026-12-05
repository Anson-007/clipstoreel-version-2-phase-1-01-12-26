"use client";

import type { OutroStyle } from "../remotion/OutroCard";

export interface SavedBrandOutroPreset {
  styleType: OutroStyle;
  logoDataUrl: string | null;
  contactText: string;
  socialHandle: string;
  customBgColor: string;
  gradientIndex: number;
  transitionType: "cut" | "fade" | "slice" | "circle" | "slide";
  logoAnim: "spring" | "fade" | "drop" | "spin";
  textAnim: "slideUp" | "fade" | "scale";
  animSpeed: number;
  contactTextSize: number;
  socialTextSize: number;
  logoScaleMultiplier: number;
  logoOffsetY: number;
  bgDimOpacity: number;
  savedAt: string;
}

const STORAGE_PREFIX = "clipsToReel:savedBrandOutro:v1:";

function getStorageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

async function compressLogoForStorage(
  logoUrl: string | null,
): Promise<string | null> {
  if (!logoUrl || typeof window === "undefined") return null;

  // Already a small data URL
  if (logoUrl.startsWith("data:") && logoUrl.length < 350_000) {
    return logoUrl;
  }

  return new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const maxDim = 512;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL("image/png");
        if (dataUrl.length > 420_000) {
          dataUrl = canvas.toDataURL("image/webp", 0.85);
        }
        resolve(dataUrl.length <= 650_000 ? dataUrl : null);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = logoUrl;
  });
}

export function loadSavedBrandOutro(
  userId: string | null | undefined,
): SavedBrandOutroPreset | null {
  if (!userId || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedBrandOutroPreset>;
    if (!parsed || typeof parsed.styleType !== "string") return null;
    return parsed as SavedBrandOutroPreset;
  } catch {
    return null;
  }
}

export async function saveBrandOutroPreset(
  userId: string,
  input: {
    styleType: OutroStyle;
    logoUrl: string | null;
    contactText: string;
    socialHandle: string;
    customBgColor: string;
    gradientIndex: number;
    transitionType: "cut" | "fade" | "slice" | "circle" | "slide";
    logoAnim: "spring" | "fade" | "drop" | "spin";
    textAnim: "slideUp" | "fade" | "scale";
    animSpeed: number;
    contactTextSize: number;
    socialTextSize: number;
    logoScaleMultiplier: number;
    logoOffsetY: number;
    bgDimOpacity: number;
  },
): Promise<SavedBrandOutroPreset> {
  const logoDataUrl = await compressLogoForStorage(input.logoUrl);

  const preset: SavedBrandOutroPreset = {
    styleType: input.styleType,
    logoDataUrl,
    contactText: input.contactText,
    socialHandle: input.socialHandle,
    customBgColor: input.customBgColor,
    gradientIndex: input.gradientIndex,
    transitionType: input.transitionType,
    logoAnim: input.logoAnim,
    textAnim: input.textAnim,
    animSpeed: input.animSpeed,
    contactTextSize: input.contactTextSize,
    socialTextSize: input.socialTextSize,
    logoScaleMultiplier: input.logoScaleMultiplier,
    logoOffsetY: input.logoOffsetY,
    bgDimOpacity: input.bgDimOpacity,
    savedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        getStorageKey(userId),
        JSON.stringify(preset),
      );
    } catch {
      // If localStorage quota is tight, retry without the logo image
      const withoutLogo = { ...preset, logoDataUrl: null };
      window.localStorage.setItem(
        getStorageKey(userId),
        JSON.stringify(withoutLogo),
      );
      return withoutLogo;
    }
  }

  return preset;
}

export function clearSavedBrandOutro(userId: string | null | undefined): void {
  if (!userId || typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getStorageKey(userId));
  } catch {
    // Ignore storage errors
  }
}
