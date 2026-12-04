"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { Player, PlayerRef } from "@remotion/player";
import { UserAccountMenu } from "./UserAccountMenu";
import {
  OutroProps,
  OutroStyle,
  PRESET_GRADIENTS,
} from "../remotion/OutroCard";
import { WatermarkedFrame } from "../remotion/WatermarkOverlay";
import { useAuth } from "../context/AuthContext";
import { AuthGateModal } from "./AuthGateModal";
import { UpgradeProModal, type UpgradeReason } from "./UpgradeProModal";
import { WatermarkNoticeModal } from "./WatermarkNoticeModal";
import { SaveDraftModal } from "./SaveDraftModal";
import { trackUsageEvent } from "../lib/backend/analytics";
import { resolveWatermarkStatus } from "../lib/backend/watermark";
import { checkExportAccess, consumeExportCredit } from "../lib/backend/billing";
import {
  deleteDraft,
  extractDraftErrorCode,
  getDraftById,
  getExtensionFromMime,
  listDrafts,
  requestDraftUploadUrls,
  saveDraftMetadata,
  uploadBlobToDraftStorage,
  type DraftLimitItem,
  type DraftSlotState,
  type DraftStateJson,
} from "../lib/backend/drafts";
import { SlotCounterPill } from "./EditorMediaAddons";
import {
  MediaSlotGrid,
  SlotMediaItem,
  createInitialSlots,
  resolveSlotUrls,
  isVideoUrl,
} from "./MediaSlotGrid";
import { TrendingExportModal } from "./TrendingExportModal";
import { ImageCropModal } from "./ImageCropModal";
import { EditorOnboardingTour } from "./EditorOnboardingTour";
import { getTemplateConfig } from "../data/templates";
import Link from "next/link";
import {
  ArrowLeft,
  UploadCloud,
  Download,
  Music,
  Settings2,
  Play,
  Pause,
  Loader2,
  Eye,
  EyeOff,
  Camera,
  AlertCircle,
  ImageIcon,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  HelpCircle,
  Save,
  Crown,
  FolderOpen,
  Info,
  X,
} from "lucide-react";

export type OutroTransitionType = "cut" | "fade" | "slice" | "circle" | "slide";

const DEFAULT_FALLBACK_PHOTOS = [
  "/w1.jpg",
  "/w2.jpg",
  "/w3.jpg",
  "/w4.jpg",
  "/w5.jpg",
  "/w6.jpg",
  "/w7.jpg",
  "/w8.jpg",
];

async function ensureDataUrl(url: string): Promise<string> {
  const hashMatch = url.match(/#(video|image)$/);
  const hash = hashMatch ? hashMatch[0] : "";
  const cleanUrl = url.replace(/#(video|image)$/, "");
  if (
    cleanUrl.startsWith("data:") ||
    cleanUrl.startsWith("blob:") ||
    cleanUrl.startsWith("/")
  ) {
    return url;
  }
  try {
    const res = await fetch(cleanUrl, { mode: "cors" });
    const blob = await res.blob();
    if (blob.type.startsWith("video/") || hash === "#video") {
      return `${URL.createObjectURL(blob)}${hash}`;
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(`${reader.result as string}${hash}`);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

async function fetchLocalUrlAsBlob(url: string): Promise<Blob> {
  const cleanUrl = url.replace(/#(video|image)$/, "");
  const res = await fetch(cleanUrl);
  if (!res.ok) {
    throw new Error("Could not read local media file for draft upload.");
  }
  return res.blob();
}

async function inspectImageFile(
  file: File,
): Promise<{ url: string; needsCropPrompt: boolean }> {
  return new Promise((resolve, reject) => {
    const tempUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const ratio = img.height / img.width;
      const needsCropPrompt = ratio < 1.2;
      resolve({ url: tempUrl, needsCropPrompt });
    };
    img.onerror = () => reject(`Failed to load "${file.name}".`);
    img.src = tempUrl;
  });
}

async function inspectMediaFile(
  file: File,
  appendHash: boolean,
): Promise<{ url: string; needsCropPrompt: boolean }> {
  if (file.type.startsWith("video/")) {
    const blobUrl = URL.createObjectURL(file);
    return {
      url: appendHash ? `${blobUrl}#video` : blobUrl,
      needsCropPrompt: false,
    };
  }
  if (file.type.startsWith("image/")) {
    const res = await inspectImageFile(file);
    return {
      url: appendHash ? `${res.url}#image` : res.url,
      needsCropPrompt: res.needsCropPrompt,
    };
  }
  throw `"${file.name}" is not a supported image or video file.`;
}

type UIOutroData = Omit<OutroProps, "styleType"> & {
  styleType: OutroStyle | "none";
  customBgColor: string;
  gradientIndex: number;
  transitionType: OutroTransitionType;
  logoAnim: "spring" | "fade" | "drop" | "spin";
  textAnim: "slideUp" | "fade" | "scale";
  animSpeed: number;
  contactTextSize: number;
  socialTextSize: number;
  logoScaleMultiplier: number;
  logoOffsetY: number;
  bgDimOpacity: number;
};

export interface PhotoPresetEditorProps {
  templateId: string;
  compositionId: string;
  component: React.ComponentType<any>;
  getTotalFrames: (showOutro?: boolean, transition?: any) => number;
  title?: string;
  audioName?: string;
  maxSlots?: number;
  slotLabels?: string[];
  backHref?: string;
  isTrending?: boolean;
  igCaption?: string;
  exportGradient?: string;
  fallbackPhotos?: string[];
  mediaType?: "photos" | "videos" | "mixed";
  accept?: string;
  appendMediaHash?: boolean;
  mediaPropName?: string;
  extraInputProps?: Record<string, any>;
  extraMediaControls?: React.ReactNode;
  customTextValues?: Record<string, string>;
  onRestoreCustomTextValues?: (values: Record<string, string>) => void;
  hasFeatureVideo?: boolean;
  featureVideoUrl?: string | null;
  featureVideoDefaultUrl?: string | null;
  featureVideoStoragePath?: string | null;
  onFeatureVideoStoragePathChange?: (path: string | null) => void;
  onRestoreFeatureVideo?: (params: {
    url: string | null;
    storagePath: string | null;
  }) => void;
}

export const PhotoPresetEditor: React.FC<PhotoPresetEditorProps> = ({
  templateId,
  compositionId,
  component,
  getTotalFrames,
  title: propTitle,
  audioName: propAudioName,
  maxSlots: propMaxSlots,
  slotLabels,
  backHref: propBackHref,
  isTrending = true,
  igCaption,
  exportGradient = "from-amber-500 via-rose-500 to-red-500",
  fallbackPhotos = DEFAULT_FALLBACK_PHOTOS,
  mediaType = "photos",
  accept = "image/*",
  appendMediaHash = false,
  mediaPropName = "photos",
  extraInputProps,
  extraMediaControls,
  customTextValues,
  onRestoreCustomTextValues,
  hasFeatureVideo = false,
  featureVideoUrl = null,
  featureVideoDefaultUrl = null,
  featureVideoStoragePath = null,
  onFeatureVideoStoragePathChange,
  onRestoreFeatureVideo,
}) => {
  const tplConfig = getTemplateConfig(templateId);
  const title = propTitle || tplConfig?.title || templateId;
  const audioName = propAudioName || tplConfig?.audioName || "Audio.mp3";
  const maxSlots = propMaxSlots || tplConfig?.maxSlots || 10;
  const backHref = propBackHref || (isTrending ? "/trends" : "/templates");
  const defaultPhotos = tplConfig?.defaultMedia?.length
    ? tplConfig.defaultMedia
    : fallbackPhotos;

  const [activeTab, setActiveTab] = useState<"media" | "branding">("media");
  const [showTourReplay, setShowTourReplay] = useState(false);

  const [draftSlots, setDraftSlots] = useState<SlotMediaItem[]>(() =>
    createInitialSlots(defaultPhotos, maxSlots),
  );
  const [committedPhotos, setCommittedPhotos] = useState<string[]>(() =>
    resolveSlotUrls(createInitialSlots(defaultPhotos, maxSlots), false),
  );
  const [repeatUserPhotosMode, setRepeatUserPhotosMode] = useState(false);
  const [hasUnappliedChanges, setHasUnappliedChanges] = useState(false);
  const [showEmptySlotPrompt, setShowEmptySlotPrompt] = useState(false);

  const [cropQueue, setCropQueue] = useState<
    { slotIndex: number; imageSrc: string; isLandscapeAutoPrompt: boolean }[]
  >([]);
  const activeCropItem = cropQueue[0] || null;

  const [isUpdating, setIsUpdating] = useState(false);

  const [outroData, setOutroData] = useState<UIOutroData>({
    styleType: "none",
    logoUrl: null,
    bgUrl: null,
    contactText: "123 Business Road, Suite 100\nHyderabad, TG 500034",
    socialHandle: "@yourbrand",
    customBgColor: "#4f46e5",
    gradientIndex: 0,
    transitionType: "circle",
    logoAnim: "spring",
    textAnim: "slideUp",
    animSpeed: 25,
    contactTextSize: 30,
    socialTextSize: 35,
    logoScaleMultiplier: 1,
    logoOffsetY: 0,
    bgDimOpacity: 0.7,
  });
  const [outroLogoStoragePath, setOutroLogoStoragePath] = useState<
    string | null
  >(null);
  const [outroBgStoragePath, setOutroBgStoragePath] = useState<string | null>(
    null,
  );

  const isOutroEnabled = outroData.styleType !== "none";
  const needsBgImage = ["classic", "glass", "split"].includes(
    outroData.styleType,
  );
  const needsColorPicker = outroData.styleType === "custom-color";
  const needsGradientPicker = outroData.styleType === "gradient-preset";

  const [resolution, setResolution] = useState<"1080p" | "2k" | "4k">("1080p");
  const [showExportModal, setShowExportModal] = useState(false);
  const [checkingExportAccess, setCheckingExportAccess] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [upgradeModal, setUpgradeModal] = useState<{
    isOpen: boolean;
    reason: UpgradeReason;
  }>({ isOpen: false, reason: "upgrade" });
  const [showWatermarkNotice, setShowWatermarkNotice] = useState(false);
  const [exportNoticeToast, setExportNoticeToast] = useState<string | null>(
    null,
  );
  const [shouldWatermark, setShouldWatermark] = useState<boolean>(false);
  const hasTrackedUploadRef = useRef(false);
  const hasShownWatermarkNoticeRef = useRef(false);

  // Cloud Drafts state
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [activeDraftTitle, setActiveDraftTitle] = useState<string>(
    `${title} Draft`,
  );
  const [isLoadingDraft, setIsLoadingDraft] = useState(false);
  const [draftBannerError, setDraftBannerError] = useState<string | null>(null);
  const [showSaveDraftModal, setShowSaveDraftModal] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [saveProgress, setSaveProgress] = useState<string | null>(null);
  const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [draftLimitState, setDraftLimitState] = useState<{
    maxSlots: number;
    drafts: DraftLimitItem[];
  } | null>(null);
  const loadedDraftIdRef = useRef<string | null>(null);

  const isAdmin = profile?.role === "admin";
  const planTier = String(profile?.plan_tier || "basic");
  const cleanCredits = Math.max(0, Number(profile?.clean_credits ?? 0));
  const watermarkedCredits = Math.max(
    0,
    Number(profile?.watermarked_credits ?? 0),
  );
  const canUseDrafts = isAdmin || planTier !== "basic";

  const requireAuth = useCallback((): boolean => {
    if (authLoading) return false;
    if (!user) {
      setShowAuthModal(true);
      return false;
    }
    return true;
  }, [user, authLoading]);

  const maybeShowWatermarkNotice = useCallback(() => {
    if (
      user &&
      profile &&
      profile.role !== "admin" &&
      cleanCredits === 0 &&
      watermarkedCredits > 0 &&
      !hasShownWatermarkNoticeRef.current
    ) {
      hasShownWatermarkNoticeRef.current = true;
      setShowWatermarkNotice(true);
    }
  }, [user, profile, cleanCredits, watermarkedCredits]);

  // Stable Remotion wrapper component — prevents Player remounts while burning watermark on export
  const WatermarkedComponent = useMemo<React.ComponentType<any>>(() => {
    const InnerComponent = component;
    const Wrapped: React.ComponentType<any> = ({
      __showWatermark,
      ...rest
    }) => (
      <WatermarkedFrame showWatermark={Boolean(__showWatermark)}>
        <InnerComponent {...rest} />
      </WatermarkedFrame>
    );
    Wrapped.displayName = `Watermarked(${InnerComponent.displayName || InnerComponent.name || "Template"})`;
    return Wrapped;
  }, [component]);

  // Sync live preview watermark strictly from user's clean_credits balance
  useEffect(() => {
    if (profile) {
      const nextWm = !(
        profile.role === "admin" || Number(profile.clean_credits ?? 0) > 0
      );
      setShouldWatermark(nextWm);
      if (!nextWm) {
        hasShownWatermarkNoticeRef.current = false;
      }
    }

    let active = true;
    resolveWatermarkStatus(templateId, user?.id ?? null).then((res) => {
      if (active) {
        setShouldWatermark(res.showWatermark);
      }
    });
    return () => {
      active = false;
    };
  }, [
    templateId,
    user?.id,
    profile,
    profile?.role,
    profile?.plan_tier,
    profile?.clean_credits,
    profile?.watermarked_credits,
  ]);

  // Restore saved cloud draft when URL has ?draft=<id>
  useEffect(() => {
    if (typeof window === "undefined" || authLoading) return;
    const draftParam = new URLSearchParams(window.location.search).get("draft");
    if (!draftParam) return;
    if (loadedDraftIdRef.current === draftParam) return;

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    let active = true;
    setIsLoadingDraft(true);
    setDraftBannerError(null);

    getDraftById(draftParam)
      .then((res) => {
        if (!active) return;
        const { draft, signedUrls } = res;
        if (draft.template_id !== templateId) {
          setDraftBannerError(
            "This draft belongs to a different template and cannot be loaded here.",
          );
          return;
        }

        const state = draft.state_json;
        const baseSlots = createInitialSlots(defaultPhotos, maxSlots);
        const restoredSlots: SlotMediaItem[] = baseSlots.map((base, idx) => {
          const saved = state?.slots?.find((s) => s.index === idx);
          if (
            saved?.isUserUploaded &&
            saved.storagePath &&
            signedUrls[saved.storagePath]
          ) {
            const rawSigned = signedUrls[saved.storagePath];
            const hash =
              saved.mediaKind === "video"
                ? "#video"
                : appendMediaHash
                  ? "#image"
                  : "";
            const fullUrl = `${rawSigned}${hash}`;
            return {
              ...base,
              url: fullUrl,
              originalUrl: fullUrl,
              isUserUploaded: true,
              storagePath: saved.storagePath,
            };
          }
          return base;
        });

        const shouldRepeat = Boolean(state?.repeatUserPhotos);
        setDraftSlots(restoredSlots);
        setRepeatUserPhotosMode(shouldRepeat);
        setCommittedPhotos(resolveSlotUrls(restoredSlots, shouldRepeat));
        setHasUnappliedChanges(false);
        setShowEmptySlotPrompt(false);

        if (
          state?.resolution === "1080p" ||
          state?.resolution === "2k" ||
          state?.resolution === "4k"
        ) {
          setResolution(state.resolution);
        }

        if (state?.outro) {
          const logoPath = state.outro.logoPath || null;
          const bgPath = state.outro.bgPath || null;
          setOutroLogoStoragePath(logoPath);
          setOutroBgStoragePath(bgPath);
          setOutroData((prev) => ({
            ...prev,
            styleType: (state.outro.styleType || "none") as OutroStyle | "none",
            logoUrl: logoPath ? signedUrls[logoPath] || null : null,
            bgUrl: bgPath ? signedUrls[bgPath] || null : null,
            contactText: state.outro.contactText ?? prev.contactText,
            socialHandle: state.outro.socialHandle ?? prev.socialHandle,
            customBgColor: state.outro.customBgColor ?? prev.customBgColor,
            gradientIndex:
              typeof state.outro.gradientIndex === "number"
                ? state.outro.gradientIndex
                : prev.gradientIndex,
            transitionType: (state.outro.transitionType ||
              prev.transitionType) as OutroTransitionType,
            logoAnim: (state.outro.logoAnim ||
              prev.logoAnim) as UIOutroData["logoAnim"],
            textAnim: (state.outro.textAnim ||
              prev.textAnim) as UIOutroData["textAnim"],
            animSpeed:
              typeof state.outro.animSpeed === "number"
                ? state.outro.animSpeed
                : prev.animSpeed,
            contactTextSize:
              typeof state.outro.contactTextSize === "number"
                ? state.outro.contactTextSize
                : prev.contactTextSize,
            socialTextSize:
              typeof state.outro.socialTextSize === "number"
                ? state.outro.socialTextSize
                : prev.socialTextSize,
            logoScaleMultiplier:
              typeof state.outro.logoScaleMultiplier === "number"
                ? state.outro.logoScaleMultiplier
                : prev.logoScaleMultiplier,
            logoOffsetY:
              typeof state.outro.logoOffsetY === "number"
                ? state.outro.logoOffsetY
                : prev.logoOffsetY,
            bgDimOpacity:
              typeof state.outro.bgDimOpacity === "number"
                ? state.outro.bgDimOpacity
                : prev.bgDimOpacity,
          }));
        }

        if (state?.customTextValues && onRestoreCustomTextValues) {
          onRestoreCustomTextValues(state.customTextValues);
        }

        if (hasFeatureVideo && state?.featureVideo && onRestoreFeatureVideo) {
          if (state.featureVideo.isRemoved) {
            onRestoreFeatureVideo({ url: null, storagePath: null });
          } else if (
            state.featureVideo.storagePath &&
            signedUrls[state.featureVideo.storagePath]
          ) {
            onRestoreFeatureVideo({
              url: signedUrls[state.featureVideo.storagePath],
              storagePath: state.featureVideo.storagePath,
            });
          } else {
            onRestoreFeatureVideo({
              url: featureVideoDefaultUrl,
              storagePath: null,
            });
          }
        }

        setActiveDraftId(draft.id);
        setActiveDraftTitle(draft.title);
        loadedDraftIdRef.current = draft.id;
      })
      .catch((err) => {
        if (!active) return;
        setDraftBannerError(
          err instanceof Error ? err.message : "Failed to load saved draft.",
        );
      })
      .finally(() => {
        if (active) setIsLoadingDraft(false);
      });

    return () => {
      active = false;
    };
  }, [
    authLoading,
    user,
    templateId,
    defaultPhotos,
    maxSlots,
    appendMediaHash,
    hasFeatureVideo,
    featureVideoDefaultUrl,
    onRestoreCustomTextValues,
    onRestoreFeatureVideo,
  ]);

  const [uploadError, setUploadError] = useState<{
    show: boolean;
    message: string;
  }>({ show: false, message: "" });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [showInstagramOverlay, setShowInstagramOverlay] = useState(false);

  const playerRef = useRef<PlayerRef>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const fps = 30;

  const uploadedCount = draftSlots.filter((s) => s.isUserUploaded).length;
  const emptyCount = maxSlots - uploadedCount;

  const BASE_DURATION = getTotalFrames(false, "cut");
  const activeTotalFrames = getTotalFrames(
    isOutroEnabled,
    outroData.transitionType,
  );

  // Track template open once per visit
  useEffect(() => {
    trackUsageEvent({
      templateId,
      eventType: "open",
      userId: user?.id ?? null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId]);

  const ensureOutroVisible = useCallback(
    (startFrameOffset: number = 75) => {
      setIsUpdating(true);
      setTimeout(() => {
        if (playerRef.current) {
          playerRef.current.pause();
          playerRef.current.seekTo(BASE_DURATION + startFrameOffset);
        }
        setIsUpdating(false);
      }, 150);
    },
    [BASE_DURATION],
  );

  const forcePreviewTransition = useCallback(() => {
    setIsUpdating(true);
    setTimeout(() => {
      if (playerRef.current) {
        playerRef.current.seekTo(BASE_DURATION - 30);
        playerRef.current.play();
      }
      setIsUpdating(false);
    }, 150);
  }, [BASE_DURATION]);

  const handleOpenOutroFromGrid = useCallback(() => {
    if (!requireAuth()) return;
    setActiveTab("branding");
    if (outroData.styleType === "none") {
      setOutroData((prev) => ({ ...prev, styleType: "classic" }));
    }
    ensureOutroVisible(40);
  }, [requireAuth, outroData.styleType, ensureOutroVisible]);

  useEffect(() => {
    let animationFrameId: number;
    const updatePlayerState = () => {
      if (playerRef.current) {
        setIsPlaying(playerRef.current.isPlaying());
        setCurrentFrame(playerRef.current.getCurrentFrame());
      }
      animationFrameId = requestAnimationFrame(updatePlayerState);
    };
    updatePlayerState();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const togglePlayPause = () => {
    if (playerRef.current) {
      if (playerRef.current.isPlaying()) playerRef.current.pause();
      else playerRef.current.play();
    }
  };

  const handleSeekVideo = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!playerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    const newFrame = Math.round(percentage * activeTotalFrames);
    playerRef.current.seekTo(newFrame);
    setCurrentFrame(newFrame);
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return "0:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleOutroImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "logo" | "bg",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (type === "logo") {
      setOutroLogoStoragePath(null);
    } else {
      setOutroBgStoragePath(null);
    }
    setOutroData((prev) => ({
      ...prev,
      [type === "logo" ? "logoUrl" : "bgUrl"]: url,
    }));
    ensureOutroVisible(30);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fileList = Array.from(files);

    const loaded: { url: string; needsCropPrompt: boolean }[] = [];
    for (const file of fileList) {
      try {
        loaded.push(await inspectMediaFile(file, appendMediaHash));
      } catch (error: any) {
        setUploadError({ show: true, message: error });
        break;
      }
    }

    if (loaded.length > 0) {
      maybeShowWatermarkNotice();

      if (!hasTrackedUploadRef.current) {
        hasTrackedUploadRef.current = true;
        trackUsageEvent({
          templateId,
          eventType: "upload",
          userId: user?.id ?? null,
        });
      }

      const toPrompt: {
        slotIndex: number;
        imageSrc: string;
        isLandscapeAutoPrompt: boolean;
      }[] = [];

      setDraftSlots((prev) => {
        const next = [...prev];
        let idx = 0;

        for (let i = 0; i < next.length && idx < loaded.length; i++) {
          if (!next[i].isUserUploaded) {
            next[i] = {
              ...next[i],
              url: loaded[idx].url,
              originalUrl: loaded[idx].url,
              isUserUploaded: true,
              storagePath: undefined,
            };
            if (loaded[idx].needsCropPrompt) {
              toPrompt.push({
                slotIndex: i,
                imageSrc: loaded[idx].url.replace(/#(video|image)$/, ""),
                isLandscapeAutoPrompt: true,
              });
            }
            idx++;
          }
        }

        for (let i = 0; i < next.length && idx < loaded.length; i++) {
          next[i] = {
            ...next[i],
            url: loaded[idx].url,
            originalUrl: loaded[idx].url,
            isUserUploaded: true,
            storagePath: undefined,
          };
          if (loaded[idx].needsCropPrompt) {
            toPrompt.push({
              slotIndex: i,
              imageSrc: loaded[idx].url.replace(/#(video|image)$/, ""),
              isLandscapeAutoPrompt: true,
            });
          }
          idx++;
        }

        return next;
      });

      if (toPrompt.length > 0) {
        setCropQueue((prev) => [...prev, ...toPrompt]);
      }
      setHasUnappliedChanges(true);
      setShowEmptySlotPrompt(false);
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleReplaceSlot = async (startIndex: number, files: File[]) => {
    const loaded: { url: string; needsCropPrompt: boolean }[] = [];
    for (const file of files) {
      try {
        loaded.push(await inspectMediaFile(file, appendMediaHash));
      } catch (error: any) {
        setUploadError({ show: true, message: error });
        break;
      }
    }

    if (loaded.length > 0) {
      maybeShowWatermarkNotice();

      if (!hasTrackedUploadRef.current) {
        hasTrackedUploadRef.current = true;
        trackUsageEvent({
          templateId,
          eventType: "upload",
          userId: user?.id ?? null,
        });
      }

      const toPrompt: {
        slotIndex: number;
        imageSrc: string;
        isLandscapeAutoPrompt: boolean;
      }[] = [];

      setDraftSlots((prev) => {
        const next = [...prev];
        for (
          let i = 0;
          i < loaded.length && startIndex + i < next.length;
          i++
        ) {
          const targetIdx = startIndex + i;
          next[targetIdx] = {
            ...next[targetIdx],
            url: loaded[i].url,
            originalUrl: loaded[i].url,
            isUserUploaded: true,
            storagePath: undefined,
          };
          if (loaded[i].needsCropPrompt) {
            toPrompt.push({
              slotIndex: targetIdx,
              imageSrc: loaded[i].url.replace(/#(video|image)$/, ""),
              isLandscapeAutoPrompt: true,
            });
          }
        }
        return next;
      });

      if (toPrompt.length > 0) {
        setCropQueue((prev) => [...prev, ...toPrompt]);
      }
      setHasUnappliedChanges(true);
      setShowEmptySlotPrompt(false);
    }
  };

  const handleOpenCropSlot = (index: number) => {
    const slot = draftSlots[index];
    if (!slot || !slot.isUserUploaded) return;
    setCropQueue([
      {
        slotIndex: index,
        imageSrc: (slot.originalUrl || slot.url).replace(/#(video|image)$/, ""),
        isLandscapeAutoPrompt: false,
      },
    ]);
  };

  const handleApplyCrop = (croppedUrl: string) => {
    if (!activeCropItem) return;
    const { slotIndex } = activeCropItem;
    const finalUrl = appendMediaHash ? `${croppedUrl}#image` : croppedUrl;
    setDraftSlots((prev) =>
      prev.map((slot, i) =>
        i === slotIndex
          ? { ...slot, url: finalUrl, storagePath: undefined }
          : slot,
      ),
    );
    setHasUnappliedChanges(true);
    setCropQueue((prev) => prev.slice(1));
  };

  const handleReorderSlots = (fromIndex: number, toIndex: number) => {
    if (!requireAuth()) return;
    setDraftSlots((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setHasUnappliedChanges(true);
    setShowEmptySlotPrompt(false);
  };

  const handleResetSlot = (index: number) => {
    setDraftSlots((prev) =>
      prev.map((slot, i) =>
        i === index
          ? {
              ...slot,
              url: slot.defaultUrl,
              originalUrl: undefined,
              isUserUploaded: false,
              storagePath: undefined,
            }
          : slot,
      ),
    );
    setHasUnappliedChanges(true);
    setShowEmptySlotPrompt(false);
  };

  const applyPreview = (repeatUserPhotos: boolean) => {
    setRepeatUserPhotosMode(repeatUserPhotos);
    const resolved = resolveSlotUrls(draftSlots, repeatUserPhotos);
    setCommittedPhotos(resolved);
    setHasUnappliedChanges(false);
    setShowEmptySlotPrompt(false);

    setIsUpdating(true);
    setTimeout(() => {
      if (playerRef.current) {
        playerRef.current.seekTo(0);
        playerRef.current.play();
      }
      setIsUpdating(false);
    }, 120);
  };

  const handlePreviewButtonClick = () => {
    if (uploadedCount > 0 && emptyCount > 0) {
      setShowEmptySlotPrompt(true);
      return;
    }
    applyPreview(false);
  };

  // --- CLOUD DRAFT SAVE FLOW ---
  const handleOpenSaveDraft = async () => {
    if (!requireAuth()) return;
    if (!canUseDrafts) {
      setUpgradeModal({ isOpen: true, reason: "pro_drafts" });
      return;
    }

    setSaveErrorMsg(null);
    setSavedNotice(null);
    setSaveProgress(null);
    setDraftLimitState(null);

    if (!activeDraftId) {
      try {
        const res = await listDrafts();
        if (!res.canUseDrafts) {
          setUpgradeModal({ isOpen: true, reason: "pro_drafts" });
          return;
        }
        if (res.usedSlots >= res.maxSlots) {
          setDraftLimitState({
            maxSlots: res.maxSlots,
            drafts: res.drafts.map((d) => ({
              id: d.id,
              template_id: d.template_id,
              title: d.title,
              updated_at: d.updated_at,
            })),
          });
        }
      } catch {
        // Backend still enforces limits safely
      }
    }

    setShowSaveDraftModal(true);
  };

  const handleDeleteExistingDraftInModal = async (draftIdToDelete: string) => {
    setSaveErrorMsg(null);
    try {
      await deleteDraft(draftIdToDelete);
      setDraftLimitState((prev) => {
        if (!prev) return null;
        const remaining = prev.drafts.filter((d) => d.id !== draftIdToDelete);
        if (remaining.length < prev.maxSlots) {
          return null;
        }
        return { ...prev, drafts: remaining };
      });
    } catch (err) {
      setSaveErrorMsg(
        err instanceof Error ? err.message : "Failed to delete draft.",
      );
    }
  };

  const handleConfirmSaveDraft = async (draftTitle: string) => {
    setIsSavingDraft(true);
    setSaveErrorMsg(null);
    setSavedNotice(null);
    setSaveProgress("Preparing draft media...");

    try {
      interface PendingUpload {
        key: string;
        blob: Blob;
        extension: string;
      }

      const pendingUploads: PendingUpload[] = [];
      const existingSlotPaths: Record<number, string> = {};

      for (let i = 0; i < draftSlots.length; i++) {
        const slot = draftSlots[i];
        if (!slot.isUserUploaded) continue;
        if (slot.storagePath) {
          existingSlotPaths[i] = slot.storagePath;
          continue;
        }
        const blob = await fetchLocalUrlAsBlob(slot.url);
        const fallbackExt = isVideoUrl(slot.url) ? "mp4" : "jpg";
        pendingUploads.push({
          key: `slot_${i}`,
          blob,
          extension: getExtensionFromMime(blob.type, fallbackExt),
        });
      }

      let resolvedLogoPath = outroLogoStoragePath;
      if (
        !resolvedLogoPath &&
        outroData.logoUrl &&
        (outroData.logoUrl.startsWith("blob:") ||
          outroData.logoUrl.startsWith("data:"))
      ) {
        const blob = await fetchLocalUrlAsBlob(outroData.logoUrl);
        pendingUploads.push({
          key: "outro_logo",
          blob,
          extension: getExtensionFromMime(blob.type, "png"),
        });
      }

      let resolvedBgPath = outroBgStoragePath;
      if (
        !resolvedBgPath &&
        outroData.bgUrl &&
        (outroData.bgUrl.startsWith("blob:") ||
          outroData.bgUrl.startsWith("data:"))
      ) {
        const blob = await fetchLocalUrlAsBlob(outroData.bgUrl);
        pendingUploads.push({
          key: "outro_bg",
          blob,
          extension: getExtensionFromMime(blob.type, "jpg"),
        });
      }

      let resolvedFeatureVideoPath = featureVideoStoragePath;
      if (
        hasFeatureVideo &&
        !resolvedFeatureVideoPath &&
        featureVideoUrl &&
        featureVideoUrl !== featureVideoDefaultUrl &&
        (featureVideoUrl.startsWith("blob:") ||
          featureVideoUrl.startsWith("data:"))
      ) {
        const blob = await fetchLocalUrlAsBlob(featureVideoUrl);
        pendingUploads.push({
          key: "feature_video",
          blob,
          extension: getExtensionFromMime(blob.type, "mp4"),
        });
      }

      let targetDraftId = activeDraftId;
      const uploadedPathByKey: Record<string, string> = {};

      if (pendingUploads.length > 0) {
        setSaveProgress("Requesting secure upload links...");
        const uploadPlan = await requestDraftUploadUrls({
          draftId: targetDraftId,
          files: pendingUploads.map((p) => ({
            key: p.key,
            extension: p.extension,
          })),
        });
        targetDraftId = uploadPlan.draftId;

        for (let i = 0; i < pendingUploads.length; i++) {
          const item = pendingUploads[i];
          const target = uploadPlan.uploads.find((u) => u.key === item.key);
          if (!target) {
            throw new Error(`Missing upload URL for ${item.key}.`);
          }
          setSaveProgress(
            `Uploading media (${i + 1}/${pendingUploads.length})...`,
          );
          await uploadBlobToDraftStorage(target, item.blob);
          uploadedPathByKey[item.key] = target.path;
        }
      }

      if (uploadedPathByKey["outro_logo"]) {
        resolvedLogoPath = uploadedPathByKey["outro_logo"];
      }
      if (uploadedPathByKey["outro_bg"]) {
        resolvedBgPath = uploadedPathByKey["outro_bg"];
      }
      if (uploadedPathByKey["feature_video"]) {
        resolvedFeatureVideoPath = uploadedPathByKey["feature_video"];
      }

      const allStoragePaths: string[] = [];
      let thumbnailPath: string | null = null;
      const serializedSlots: DraftSlotState[] = [];

      const updatedDraftSlots = draftSlots.map((slot, i) => {
        if (!slot.isUserUploaded) {
          serializedSlots.push({ index: i, isUserUploaded: false });
          return slot;
        }

        const finalPath =
          existingSlotPaths[i] || uploadedPathByKey[`slot_${i}`] || null;
        const mediaKind: "image" | "video" = isVideoUrl(slot.url)
          ? "video"
          : "image";

        if (finalPath) {
          allStoragePaths.push(finalPath);
          if (!thumbnailPath && mediaKind === "image") {
            thumbnailPath = finalPath;
          }
        }

        serializedSlots.push({
          index: i,
          isUserUploaded: true,
          storagePath: finalPath,
          mediaKind,
        });

        return finalPath ? { ...slot, storagePath: finalPath } : slot;
      });

      if (resolvedLogoPath) allStoragePaths.push(resolvedLogoPath);
      if (resolvedBgPath) allStoragePaths.push(resolvedBgPath);
      if (resolvedFeatureVideoPath)
        allStoragePaths.push(resolvedFeatureVideoPath);

      const stateJson: DraftStateJson = {
        version: 1,
        resolution,
        repeatUserPhotos: repeatUserPhotosMode,
        slots: serializedSlots,
        outro: {
          styleType: outroData.styleType,
          logoPath: resolvedLogoPath,
          bgPath: resolvedBgPath,
          contactText: outroData.contactText,
          socialHandle: outroData.socialHandle,
          customBgColor: outroData.customBgColor,
          gradientIndex: outroData.gradientIndex,
          transitionType: outroData.transitionType,
          logoAnim: outroData.logoAnim,
          textAnim: outroData.textAnim,
          animSpeed: outroData.animSpeed,
          contactTextSize: outroData.contactTextSize,
          socialTextSize: outroData.socialTextSize,
          logoScaleMultiplier: outroData.logoScaleMultiplier,
          logoOffsetY: outroData.logoOffsetY,
          bgDimOpacity: outroData.bgDimOpacity,
        },
        ...(customTextValues ? { customTextValues } : {}),
        ...(hasFeatureVideo
          ? {
              featureVideo: {
                isRemoved: featureVideoUrl === null,
                storagePath: resolvedFeatureVideoPath,
              },
            }
          : {}),
      };

      setSaveProgress("Saving draft to cloud...");
      const saved = await saveDraftMetadata({
        id: targetDraftId,
        templateId,
        title: draftTitle,
        stateJson,
        storagePaths: allStoragePaths,
        thumbnailPath,
      });

      setDraftSlots(updatedDraftSlots);
      setOutroLogoStoragePath(resolvedLogoPath);
      setOutroBgStoragePath(resolvedBgPath);
      if (onFeatureVideoStoragePathChange) {
        onFeatureVideoStoragePathChange(resolvedFeatureVideoPath);
      }

      setActiveDraftId(saved.draft.id);
      setActiveDraftTitle(saved.draft.title);
      loadedDraftIdRef.current = saved.draft.id;

      if (typeof window !== "undefined") {
        const nextUrl = `${window.location.pathname}?draft=${encodeURIComponent(saved.draft.id)}`;
        window.history.replaceState(null, "", nextUrl);
      }

      setSavedNotice(
        `Saved in slot ${saved.usedSlots} of ${saved.maxSlots}. You can resume anytime from My Drafts.`,
      );
    } catch (err) {
      const parsed = extractDraftErrorCode(err);
      if (parsed.code === "PRO_DRAFTS_REQUIRED") {
        setShowSaveDraftModal(false);
        setUpgradeModal({ isOpen: true, reason: "pro_drafts" });
      } else if (parsed.code === "DRAFT_LIMIT_REACHED") {
        setDraftLimitState({
          maxSlots: parsed.maxSlots ?? 2,
          drafts: parsed.drafts ?? [],
        });
      } else {
        setSaveErrorMsg(parsed.message);
      }
    } finally {
      setIsSavingDraft(false);
      setSaveProgress(null);
    }
  };

  // --- EXPORT FLOW ---
  const handleExport = async (muteAudio: boolean = false) => {
    setShowExportModal(false);
    if (playerRef.current && playerRef.current.isPlaying()) {
      playerRef.current.pause();
    }
    setIsExporting(true);
    setRenderProgress(0);
    setStatusMessage("Verifying plan & export credits...");
    const dimensions = {
      "1080p": { width: 1080, height: 1920 },
      "2k": { width: 1440, height: 2560 },
      "4k": { width: 2160, height: 3840 },
    }[resolution];

    try {
      // Step 1: Server-side pre-flight check (no credit deducted yet)
      const precheck = await checkExportAccess(templateId);
      if (!precheck.allowed) {
        setIsExporting(false);
        setStatusMessage(null);
        setUpgradeModal({
          isOpen: true,
          reason:
            precheck.code === "PRO_TEMPLATE_REQUIRED"
              ? "pro_template"
              : "no_credits",
        });
        return;
      }

      const applyWatermark =
        typeof precheck.showWatermark === "boolean"
          ? precheck.showWatermark
          : (await resolveWatermarkStatus(templateId, user?.id ?? null))
              .showWatermark;
      setShouldWatermark(applyWatermark);

      setStatusMessage("Preparing local buffers...");
      const photosToRender = hasUnappliedChanges
        ? resolveSlotUrls(draftSlots, repeatUserPhotosMode)
        : committedPhotos;
      const safePhotos = await Promise.all(
        photosToRender.map((url) => ensureDataUrl(url)),
      );
      setStatusMessage("Initializing browser GPU encoder...");
      const { renderMediaOnWeb } = await import("@remotion/web-renderer");

      const { getBlob } = await renderMediaOnWeb({
        licenseKey: "free-license",
        delayRenderTimeoutInMilliseconds: 90000,
        composition: {
          id: compositionId,
          component: WatermarkedComponent,
          durationInFrames: activeTotalFrames,
          fps,
          width: dimensions.width,
          height: dimensions.height,
          defaultProps: {},
        },
        inputProps: {
          ...(extraInputProps || {}),
          [mediaPropName]: safePhotos,
          showOutro: isOutroEnabled,
          muteAudio,
          __showWatermark: applyWatermark,
          outroData: {
            ...outroData,
            logoUrl: outroData.logoUrl
              ? await ensureDataUrl(outroData.logoUrl)
              : null,
            bgUrl: outroData.bgUrl
              ? await ensureDataUrl(outroData.bgUrl)
              : null,
            styleType:
              outroData.styleType === "none" ? "classic" : outroData.styleType,
          },
        },
        onProgress: ({ progress }) => {
          const percent = Math.round(progress * 100);
          setRenderProgress(percent);
          setStatusMessage(
            `Encoding ${muteAudio ? "silent " : ""}video on GPU (${percent}%)...`,
          );
        },
      });

      const blob = await getBlob();

      // Step 2: Deduct 1 credit atomically (Clean burns first, then Watermarked)
      setStatusMessage("Finalizing export...");
      const consumed = await consumeExportCredit(templateId);
      if (!consumed.allowed) {
        setIsExporting(false);
        setRenderProgress(0);
        setStatusMessage(null);
        setUpgradeModal({
          isOpen: true,
          reason:
            consumed.code === "PRO_TEMPLATE_REQUIRED"
              ? "pro_template"
              : "no_credits",
        });
        return;
      }

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${templateId}-${resolution}${muteAudio ? "-no-audio" : ""}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      // Update live preview watermark immediately if user just burned their last clean credit
      if (!consumed.isAdmin && consumed.cleanCredits === 0) {
        setShouldWatermark(true);
        if (!consumed.hadWatermark && consumed.watermarkedCredits > 0) {
          const wmLabel = `${consumed.watermarkedCredits} ${
            consumed.watermarkedCredits === 1 ? "export" : "exports"
          }`;
          setExportNoticeToast(
            `Downloaded! You've used all watermark-free exports. Your next ${wmLabel} will include a Clips to Reel watermark.`,
          );
        }
      }

      void refreshProfile();

      trackUsageEvent({
        templateId,
        eventType: "export",
        userId: user?.id ?? null,
        resolution,
        hadWatermark: Boolean(consumed.hadWatermark ?? applyWatermark),
      });

      setStatusMessage("Video downloaded successfully!");
      setTimeout(() => {
        setIsExporting(false);
        setRenderProgress(0);
      }, 2500);
    } catch (err: any) {
      console.error(err);
      alert(`Export error: ${err.message || "Failed to render video"}`);
      setIsExporting(false);
      setRenderProgress(0);
      setStatusMessage(null);
    }
  };

  const handleExportButtonClick = async () => {
    if (!requireAuth()) return;
    if (checkingExportAccess || isExporting) return;

    setCheckingExportAccess(true);
    try {
      const access = await checkExportAccess(templateId);
      if (!access.allowed) {
        setUpgradeModal({
          isOpen: true,
          reason:
            access.code === "PRO_TEMPLATE_REQUIRED"
              ? "pro_template"
              : "no_credits",
        });
        return;
      }

      if (typeof access.showWatermark === "boolean") {
        setShouldWatermark(access.showWatermark);
      }

      if (isTrending) {
        setShowExportModal(true);
      } else {
        void handleExport(false);
      }
    } catch (err: any) {
      alert(
        err?.message || "Could not verify export access. Please try again.",
      );
    } finally {
      setCheckingExportAccess(false);
    }
  };

  const OUTRO_STYLES: { id: OutroStyle | "none"; label: string }[] = [
    { id: "none", label: "🚫 None" },
    { id: "classic", label: "Classic Dark" },
    { id: "elegant-dark", label: "Elegant Gold" },
    { id: "aesthetic-pastel", label: "Warm Pastel" },
    { id: "modern-corporate", label: "Corporate Grid" },
    { id: "vibrant-gradient", label: "Neon Glow" },
    { id: "glass", label: "Frosted Glass" },
    { id: "minimalist-light", label: "Editorial Light" },
    { id: "split", label: "Split Screen" },
    { id: "bold", label: "Bold Solid" },
    { id: "minimal", label: "Basic Clean" },
    { id: "custom-color", label: "🎨 Custom Color" },
    { id: "gradient-preset", label: "🌈 Gradients" },
  ];

  const singularMedia = mediaType === "videos" ? "clip" : "photo";
  const pluralMedia = mediaType === "videos" ? "clips" : "photos";

  return (
    <div className="relative flex flex-col lg:flex-row h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-indigo-950 via-slate-900 to-black lg:bg-none lg:bg-[#FDFDFF] font-sans text-slate-800">
      {exportNoticeToast && (
        <div className="fixed bottom-5 right-5 z-[95] max-w-sm rounded-2xl bg-slate-950 text-white border border-amber-400/40 px-4 py-3.5 shadow-2xl flex items-start gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-2 flex-1">
            <p className="text-xs leading-relaxed text-slate-100">
              {exportNoticeToast}
            </p>
            <button
              type="button"
              onClick={() => {
                setExportNoticeToast(null);
                setUpgradeModal({ isOpen: true, reason: "remove_watermark" });
              }}
              className="inline-flex items-center gap-1 text-[11px] font-black text-amber-300 hover:text-amber-200 cursor-pointer"
            >
              <Crown className="w-3 h-3" />
              Top Up +10 Clean Exports →
            </button>
          </div>
          <button
            type="button"
            onClick={() => setExportNoticeToast(null)}
            aria-label="Dismiss notice"
            className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isTrending && (
        <TrendingExportModal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          onSelectExport={(mute) => handleExport(mute)}
          audioName={audioName}
        />
      )}

      <AuthGateModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        templateTitle={title}
      />

      <WatermarkNoticeModal
        isOpen={showWatermarkNotice}
        onContinueWithWatermark={() => setShowWatermarkNotice(false)}
        onUpgrade={() => {
          setShowWatermarkNotice(false);
          setUpgradeModal({ isOpen: true, reason: "remove_watermark" });
        }}
        planTier={planTier}
        watermarkedCredits={watermarkedCredits}
      />

      <UpgradeProModal
        isOpen={upgradeModal.isOpen}
        onClose={() => setUpgradeModal((prev) => ({ ...prev, isOpen: false }))}
        reason={upgradeModal.reason}
        templateTitle={title}
        onSuccess={() => {
          setUpgradeModal((prev) => ({ ...prev, isOpen: false }));
          setShouldWatermark(false);
          hasShownWatermarkNoticeRef.current = false;
        }}
      />

      <SaveDraftModal
        isOpen={showSaveDraftModal}
        onClose={() => {
          if (!isSavingDraft) setShowSaveDraftModal(false);
        }}
        templateTitle={title}
        activeDraftId={activeDraftId}
        initialDraftTitle={activeDraftTitle}
        isSaving={isSavingDraft}
        saveProgress={saveProgress}
        errorMsg={saveErrorMsg}
        savedNotice={savedNotice}
        limitState={draftLimitState}
        onConfirmSave={handleConfirmSaveDraft}
        onDeleteExistingDraft={handleDeleteExistingDraftInModal}
      />

      <ImageCropModal
        isOpen={!!activeCropItem}
        imageSrc={activeCropItem?.imageSrc || null}
        slotNumber={activeCropItem ? activeCropItem.slotIndex + 1 : undefined}
        isLandscapeAutoPrompt={activeCropItem?.isLandscapeAutoPrompt}
        queueRemaining={Math.max(0, cropQueue.length - 1)}
        onClose={() => setCropQueue((prev) => prev.slice(1))}
        onApply={handleApplyCrop}
      />

      <EditorOnboardingTour
        mediaType={mediaType}
        forceOpen={showTourReplay}
        onClose={() => setShowTourReplay(false)}
      />

      {uploadError.show && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-white rounded-[2rem] p-6 shadow-2xl border border-slate-100 text-center animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500 mb-4 border border-red-100 shadow-sm">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">
              Upload Issue
            </h3>
            <p className="text-xs text-slate-500 mt-2 mb-6 px-2 leading-relaxed">
              {uploadError.message}
            </p>
            <button
              onClick={() => setUploadError({ show: false, message: "" })}
              className="w-full py-3 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-md"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      <main className="order-1 lg:order-2 h-[48dvh] lg:h-full w-full flex-1 flex flex-col items-center justify-center pt-2 pb-0 px-2 lg:p-6 relative z-10 lg:bg-slate-100">
        <div className="relative flex flex-col items-center justify-center w-full h-full max-w-[460px]">
          {isExporting && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-[24px]">
              <div className="w-[80%] bg-white/95 backdrop-blur-xl border border-amber-100 rounded-2xl p-5 shadow-2xl transition-all">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-3">
                  <span className="flex items-center gap-2 text-amber-600">
                    <Loader2 className="w-4 h-4 animate-spin" /> Rendering GPU
                    Frame...
                  </span>
                  <span className="font-mono text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">
                    {renderProgress}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className={`h-full bg-gradient-to-r ${exportGradient} rounded-full transition-all duration-300`}
                    style={{ width: `${Math.max(4, renderProgress)}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 text-center mt-3 truncate">
                  {statusMessage}
                </p>
              </div>
            </div>
          )}

          {(isUpdating || isLoadingDraft) && !isExporting && (
            <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-2 bg-slate-900/50 backdrop-blur-sm rounded-[24px] pointer-events-none transition-opacity duration-150">
              <Loader2 className="w-8 h-8 text-white animate-spin opacity-80" />
              {isLoadingDraft && (
                <span className="text-[11px] font-bold text-white/90">
                  Restoring cloud draft...
                </span>
              )}
            </div>
          )}

          <div className="h-full max-h-[85%] lg:max-h-[80vh] aspect-[9/16] rounded-2xl lg:rounded-[24px] overflow-hidden bg-black relative flex items-center justify-center shadow-2xl ring-1 ring-white/10 lg:ring-slate-900/10">
            <Player
              ref={playerRef}
              component={WatermarkedComponent}
              inputProps={{
                ...(extraInputProps || {}),
                [mediaPropName]: committedPhotos,
                showOutro: isOutroEnabled,
                muteAudio: false,
                __showWatermark: shouldWatermark,
                outroData: {
                  ...outroData,
                  styleType:
                    outroData.styleType === "none"
                      ? "classic"
                      : outroData.styleType,
                },
              }}
              durationInFrames={activeTotalFrames}
              fps={fps}
              compositionWidth={1080}
              compositionHeight={1920}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              controls={false}
              loop
              clickToPlay
              acknowledgeRemotionLicense
            />

            {showInstagramOverlay && (
              <div className="absolute inset-0 pointer-events-none z-30 flex flex-col justify-between p-3 lg:p-4 pt-4 lg:pt-6 pb-4 lg:pb-5 font-sans select-none">
                <div className="w-full flex items-center justify-between text-white/95 drop-shadow-md px-1 lg:px-2">
                  <span className="text-[10px] lg:text-xs font-bold tracking-tight">
                    Reels
                  </span>
                  <Camera className="w-4 h-4 lg:w-5 lg:h-5 text-white stroke-[2.2]" />
                </div>
                <div className="absolute top-10 lg:top-14 left-2 right-2 lg:left-3 lg:right-3 border-b border-dashed border-red-400/40 text-[7px] lg:text-[9px] font-mono text-red-300 text-center pb-0.5 tracking-wider">
                  TOP SAFE ZONE
                </div>
                <div className="w-full flex items-end justify-between pb-2 lg:pb-3 h-full">
                  <div className="flex-1 max-w-[70%] lg:max-w-[76%] text-white drop-shadow-md space-y-1.5 pl-1 mb-2 lg:mb-0">
                    <div className="flex items-center gap-1.5 lg:gap-2">
                      <div className="h-6 w-6 lg:h-7 lg:w-7 rounded-full border border-white/60 bg-gradient-to-tr from-amber-400 to-rose-600 p-[1.5px]">
                        <div className="h-full w-full rounded-full bg-slate-900 flex items-center justify-center">
                          <span className="text-[7px] lg:text-[9px] font-bold text-white">
                            RS
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] lg:text-[11px] font-bold text-white">
                        reelstudio.ai
                      </span>
                    </div>
                    <p className="text-[10px] lg:text-[10px] leading-tight text-white/95 line-clamp-2">
                      {igCaption || `${title} ✨`}
                    </p>
                    <div className="flex items-center gap-1 lg:gap-1.5 text-[7px] lg:text-[9px] text-white/90 pt-0.5">
                      <Music className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-white" />
                      <span className="truncate max-w-[150px] lg:max-w-[190px] font-medium">
                        {audioName} • Trending Audio
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="w-full max-w-[90%] lg:max-w-[80%] flex flex-col gap-2 mt-3 lg:mt-4">
            <div
              className="w-full h-1.5 lg:h-2 bg-white/20 lg:bg-slate-200 rounded-full cursor-pointer relative overflow-hidden"
              onClick={handleSeekVideo}
            >
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-75"
                style={{
                  width: `${(currentFrame / activeTotalFrames) * 100}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={togglePlayPause}
                className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-white/10 lg:bg-white hover:bg-white/20 lg:hover:bg-slate-50 flex items-center justify-center text-white lg:text-slate-700 backdrop-blur lg:shadow-sm lg:border lg:border-slate-200 transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-white lg:fill-slate-700" />
                ) : (
                  <Play className="w-4 h-4 fill-white lg:fill-slate-700 ml-0.5" />
                )}
              </button>
              <span className="text-[11px] lg:text-xs font-mono font-medium text-slate-300 lg:text-slate-500">
                {formatTime(currentFrame / fps)} /{" "}
                {formatTime(activeTotalFrames / fps)}
              </span>
            </div>
          </div>
        </div>
      </main>

      <aside className="order-2 lg:order-1 h-[52dvh] lg:h-full w-full lg:w-[480px] flex flex-col bg-white shadow-[0_-10px_40px_rgba(0,0,0,0.2)] rounded-t-[2rem] lg:rounded-none relative z-20 overflow-hidden">
        {/* z-40 ensures UserAccountMenu dropdown always sits cleanly above MediaSlotGrid labels */}
        <div className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100 pt-3 pb-3 px-4 lg:px-6 space-y-4">
          <div className="w-full flex justify-center pb-1 lg:hidden">
            <div className="w-12 h-1 bg-slate-200 rounded-full" />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                href={backHref}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 bg-slate-50 transition-colors cursor-pointer flex-shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <h1 className="text-base lg:text-xl font-black tracking-tight text-slate-950 truncate">
                {title}
              </h1>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <UserAccountMenu compact />
              <button
                type="button"
                onClick={() => setShowTourReplay(true)}
                title="Quick guide"
                className="p-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-500 hover:text-amber-600 hover:border-amber-200 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
              <div className="relative">
                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value as any)}
                  className="appearance-none rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[11px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-500/20 cursor-pointer pr-7"
                >
                  <option value="1080p">1080p</option>
                  <option value="2k">2K</option>
                  <option value="4k">4K</option>
                </select>
                <Settings2 className="w-3 h-3 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => setActiveTab("media")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === "media" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Media &amp; Layers
            </button>
            <button
              onClick={() => {
                if (requireAuth()) setActiveTab("branding");
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${activeTab === "branding" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Brand Outro
              {isOutroEnabled && (
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto w-full pb-44 lg:pb-48 px-4 lg:px-6 pt-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {activeDraftId && (
            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-[11px] font-semibold text-indigo-900">
              <span className="flex items-center gap-1.5 truncate">
                <FolderOpen className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                <span className="truncate">
                  Draft: <strong>{activeDraftTitle}</strong>
                </span>
              </span>
              <Link
                href="/drafts"
                className="text-[10px] font-bold text-indigo-700 hover:underline flex-shrink-0"
              >
                My Drafts
              </Link>
            </div>
          )}

          {draftBannerError && (
            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
              <span>{draftBannerError}</span>
              <button
                type="button"
                onClick={() => setDraftBannerError(null)}
                className="text-[10px] underline cursor-pointer flex-shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeTab === "media" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  multiple
                  accept={accept}
                  className="hidden"
                />
                <button
                  onClick={() => {
                    if (requireAuth()) fileInputRef.current?.click();
                  }}
                  className="flex-shrink-0 flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 py-1.5 px-3.5 text-[11px] font-bold text-amber-700 hover:bg-amber-100 cursor-pointer whitespace-nowrap"
                >
                  <UploadCloud className="w-3.5 h-3.5" />{" "}
                  {mediaType === "videos" ? "Add Clips" : "Add Photos"}
                </button>
                <SlotCounterPill
                  currentCount={uploadedCount}
                  maxSlots={maxSlots}
                  mediaType={mediaType}
                />

                <div className="flex-shrink-0 flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-1.5 px-3.5 text-[11px] font-bold text-slate-700 whitespace-nowrap">
                  <Music className="w-3.5 h-3.5 text-amber-600" /> {audioName}
                </div>
                <button
                  onClick={() => setShowInstagramOverlay(!showInstagramOverlay)}
                  className={`flex-shrink-0 flex items-center gap-1.5 rounded-full border py-1.5 px-3.5 text-[11px] font-bold whitespace-nowrap cursor-pointer ${showInstagramOverlay ? "border-pink-300 bg-pink-500 text-white" : "border-slate-200 bg-slate-50 text-slate-700"}`}
                >
                  {showInstagramOverlay ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-pink-500" />
                  )}{" "}
                  IG UI
                </button>
              </div>

              {extraMediaControls && (
                <div
                  onClickCapture={(e) => {
                    if (!user && !authLoading) {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowAuthModal(true);
                    }
                  }}
                >
                  {extraMediaControls}
                </div>
              )}

              {hasUnappliedChanges && !showEmptySlotPrompt && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-[11px] font-semibold text-amber-900">
                  <span>Order or media updated — tap Preview to render</span>
                  <button
                    type="button"
                    onClick={handlePreviewButtonClick}
                    className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold cursor-pointer"
                  >
                    Preview
                  </button>
                </div>
              )}

              {showEmptySlotPrompt && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2.5 shadow-sm">
                  <p className="text-[11px] font-bold text-slate-800 leading-snug">
                    {emptyCount} {emptyCount === 1 ? "slot is" : "slots are"}{" "}
                    still empty — repeat your {uploadedCount} uploaded{" "}
                    {uploadedCount === 1 ? singularMedia : pluralMedia} to fill
                    them, or use template samples?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => applyPreview(true)}
                      className="flex-1 py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      Repeat My {mediaType === "videos" ? "Clips" : "Photos"}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreview(false)}
                      className="flex-1 py-2 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      Use Samples
                    </button>
                  </div>
                </div>
              )}

              <MediaSlotGrid
                slots={draftSlots}
                slotLabels={slotLabels}
                accept={accept}
                addLabel={mediaType === "videos" ? "Add Clip" : "Add Photo"}
                onRequireAuth={requireAuth}
                onReorder={handleReorderSlots}
                onReplaceSlot={handleReplaceSlot}
                onResetSlot={handleResetSlot}
                onCropSlot={handleOpenCropSlot}
                isOutroEnabled={isOutroEnabled}
                outroLogoUrl={outroData.logoUrl}
                onOpenOutroTab={handleOpenOutroFromGrid}
              />
            </div>
          )}

          {activeTab === "branding" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                  <span>Outro Card Layout</span>
                  {isOutroEnabled && (
                    <span className="text-[9px] text-amber-500 bg-amber-50 px-1.5 rounded">
                      + 5 SEC
                    </span>
                  )}
                </label>
                <div className="flex flex-wrap gap-2">
                  {OUTRO_STYLES.map((style) => {
                    const isSelected = outroData.styleType === style.id;
                    const isNone = style.id === "none";
                    return (
                      <button
                        key={style.id}
                        onClick={() => {
                          setOutroData((prev) => ({
                            ...prev,
                            styleType: style.id,
                          }));
                          if (!isNone) ensureOutroVisible(40);
                        }}
                        className={`flex-grow py-2 px-3 text-[11px] font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap text-center ${isSelected ? (isNone ? "bg-red-50 text-red-600 border-red-200 shadow-sm" : "bg-amber-600 text-white border-amber-600 shadow-md") : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}
                      >
                        {style.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isOutroEnabled && (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                  <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                      <Sparkles className="w-3.5 h-3.5" /> Animation FX
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">
                          Reel Transition
                        </label>
                        <select
                          value={outroData.transitionType}
                          onChange={(e) => {
                            setOutroData((prev) => ({
                              ...prev,
                              transitionType: e.target.value as any,
                            }));
                            forcePreviewTransition();
                          }}
                          className="w-full text-[11px] font-bold py-1.5 px-2 rounded-lg border border-slate-200 cursor-pointer"
                        >
                          <option value="cut">Instant Cut</option>
                          <option value="fade">Smooth Fade</option>
                          <option value="circle">Expanding Circle</option>
                          <option value="slice">Diagonal Slice Wipe</option>
                          <option value="slide">Slide Up</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">
                          Logo Anim
                        </label>
                        <select
                          value={outroData.logoAnim}
                          onChange={(e) => {
                            setOutroData((prev) => ({
                              ...prev,
                              logoAnim: e.target.value as any,
                            }));
                            ensureOutroVisible();
                          }}
                          className="w-full text-[11px] font-bold py-1.5 px-2 rounded-lg border border-slate-200 cursor-pointer"
                        >
                          <option value="spring">Spring Bounce</option>
                          <option value="drop">Drop In</option>
                          <option value="spin">Spin Reveal</option>
                          <option value="fade">Simple Fade</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">
                          Text Anim
                        </label>
                        <select
                          value={outroData.textAnim}
                          onChange={(e) => {
                            setOutroData((prev) => ({
                              ...prev,
                              textAnim: e.target.value as any,
                            }));
                            ensureOutroVisible(60);
                          }}
                          className="w-full text-[11px] font-bold py-1.5 px-2 rounded-lg border border-slate-200 cursor-pointer"
                        >
                          <option value="slideUp">Slide Up Fade</option>
                          <option value="scale">Scale In</option>
                          <option value="fade">Simple Fade</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">
                          Anim Speed (Frames)
                        </label>
                        <input
                          type="range"
                          min="15"
                          max="60"
                          value={outroData.animSpeed}
                          onChange={(e) => {
                            setOutroData((prev) => ({
                              ...prev,
                              animSpeed: Number(e.target.value),
                            }));
                            ensureOutroVisible(60);
                          }}
                          className="w-full accent-amber-600 mt-1 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-amber-100/80 space-y-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[9px] font-bold text-slate-600 uppercase">
                            Logo Size
                          </label>
                          <span className="text-[9px] font-bold text-amber-700 bg-white px-1.5 py-0.5 rounded border border-amber-100">
                            {Math.round(outroData.logoScaleMultiplier * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0.5"
                          max="2"
                          step="0.05"
                          value={outroData.logoScaleMultiplier}
                          onChange={(e) => {
                            setOutroData((prev) => ({
                              ...prev,
                              logoScaleMultiplier: Number(e.target.value),
                            }));
                            ensureOutroVisible(60);
                          }}
                          className="w-full accent-amber-600 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[9px] font-bold text-slate-600 uppercase">
                            Outro Vertical Y
                          </label>
                          <div className="flex items-center gap-1">
                            {[
                              { label: "Top", val: -180 },
                              { label: "Center", val: 0 },
                              { label: "Bottom", val: 180 },
                            ].map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => {
                                  setOutroData((prev) => ({
                                    ...prev,
                                    logoOffsetY: preset.val,
                                  }));
                                  ensureOutroVisible(60);
                                }}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold border cursor-pointer ${
                                  outroData.logoOffsetY === preset.val
                                    ? "bg-amber-600 text-white border-amber-600"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                }`}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          type="range"
                          min="-250"
                          max="250"
                          step="10"
                          value={outroData.logoOffsetY}
                          onChange={(e) => {
                            setOutroData((prev) => ({
                              ...prev,
                              logoOffsetY: Number(e.target.value),
                            }));
                            ensureOutroVisible(60);
                          }}
                          className="w-full accent-amber-600 cursor-pointer"
                        />
                      </div>

                      {needsBgImage && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="text-[9px] font-bold text-slate-600 uppercase">
                              Background Dim
                            </label>
                            <span className="text-[9px] font-bold text-amber-700 bg-white px-1.5 py-0.5 rounded border border-amber-100">
                              {Math.round(outroData.bgDimOpacity * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="0.9"
                            step="0.05"
                            value={outroData.bgDimOpacity}
                            onChange={(e) => {
                              setOutroData((prev) => ({
                                ...prev,
                                bgDimOpacity: Number(e.target.value),
                              }));
                              ensureOutroVisible(60);
                            }}
                            className="w-full accent-amber-600 cursor-pointer"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className={`grid ${needsBgImage || needsColorPicker || needsGradientPicker ? "grid-cols-2" : "grid-cols-1"} gap-3`}
                  >
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Brand Logo
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        ref={logoInputRef}
                        className="hidden"
                        onChange={(e) => handleOutroImageUpload(e, "logo")}
                      />
                      <div
                        onClick={() => logoInputRef.current?.click()}
                        className="aspect-square w-full rounded-2xl border-2 border-dashed border-slate-300 bg-white hover:border-amber-400 hover:bg-amber-50 transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer overflow-hidden relative p-2"
                      >
                        {outroData.logoUrl ? (
                          <img
                            src={outroData.logoUrl}
                            alt="Logo"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <>
                            <ImageIcon className="w-5 h-5 text-slate-400" />
                            <span className="text-[9px] font-bold text-slate-500">
                              Upload Logo
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {needsBgImage && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          9:16 Background
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          ref={bgInputRef}
                          className="hidden"
                          onChange={(e) => handleOutroImageUpload(e, "bg")}
                        />
                        <div
                          onClick={() => bgInputRef.current?.click()}
                          className="aspect-square w-full rounded-2xl border-2 border-dashed border-slate-300 bg-white hover:border-amber-400 hover:bg-amber-50 transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer overflow-hidden relative"
                        >
                          {outroData.bgUrl ? (
                            <img
                              src={outroData.bgUrl}
                              alt="BG"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <>
                              <ImageIcon className="w-5 h-5 text-slate-400" />
                              <span className="text-[9px] font-bold text-slate-500">
                                Upload Image
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {needsColorPicker && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Background Color
                        </label>
                        <div className="aspect-square w-full rounded-2xl border-2 border-slate-200 bg-white flex flex-col items-center justify-center gap-2 overflow-hidden relative p-4">
                          <input
                            type="color"
                            value={outroData.customBgColor}
                            onChange={(e) => {
                              setOutroData((prev) => ({
                                ...prev,
                                customBgColor: e.target.value,
                              }));
                              ensureOutroVisible();
                            }}
                            className="w-12 h-12 rounded cursor-pointer border-0 p-0 bg-transparent"
                          />
                          <span className="text-[9px] font-bold text-slate-500 uppercase">
                            {outroData.customBgColor}
                          </span>
                        </div>
                      </div>
                    )}

                    {needsGradientPicker && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Select Gradient
                        </label>
                        <div className="aspect-square w-full rounded-2xl border-2 border-slate-200 bg-white flex flex-wrap content-center justify-center gap-2 overflow-hidden relative p-3">
                          {PRESET_GRADIENTS.map((grad, i) => (
                            <button
                              key={i}
                              onClick={() => {
                                setOutroData((prev) => ({
                                  ...prev,
                                  gradientIndex: i,
                                }));
                                ensureOutroVisible();
                              }}
                              className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${outroData.gradientIndex === i ? "border-amber-600 scale-110" : "border-transparent scale-100"}`}
                              style={{ background: grad }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 pt-2 border-t border-slate-100">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Contact &amp; Address
                        </label>
                        <span className="text-[9px] font-bold text-amber-500 bg-amber-50 px-1.5 rounded">
                          {outroData.contactTextSize}px
                        </span>
                      </div>
                      <textarea
                        value={outroData.contactText}
                        onChange={(e) => {
                          setOutroData((prev) => ({
                            ...prev,
                            contactText: e.target.value,
                          }));
                          ensureOutroVisible(60);
                        }}
                        rows={2}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 bg-slate-50 focus:bg-white transition-all"
                        placeholder="123 Business Road, Suite 100&#10;Hyderabad, TG 500034"
                      />
                      <input
                        type="range"
                        min="15"
                        max="60"
                        value={outroData.contactTextSize}
                        onChange={(e) => {
                          setOutroData((prev) => ({
                            ...prev,
                            contactTextSize: Number(e.target.value),
                          }));
                          ensureOutroVisible(60);
                        }}
                        className="w-full accent-amber-600 cursor-pointer mt-1"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Social Handle
                        </label>
                        <span className="text-[9px] font-bold text-amber-500 bg-amber-50 px-1.5 rounded">
                          {outroData.socialTextSize}px
                        </span>
                      </div>
                      <input
                        type="text"
                        value={outroData.socialHandle}
                        onChange={(e) => {
                          setOutroData((prev) => ({
                            ...prev,
                            socialHandle: e.target.value,
                          }));
                          ensureOutroVisible(60);
                        }}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 bg-slate-50 focus:bg-white transition-all"
                        placeholder="@yourbrand"
                      />
                      <input
                        type="range"
                        min="15"
                        max="60"
                        value={outroData.socialTextSize}
                        onChange={(e) => {
                          setOutroData((prev) => ({
                            ...prev,
                            socialTextSize: Number(e.target.value),
                          }));
                          ensureOutroVisible(60);
                        }}
                        className="w-full accent-amber-600 cursor-pointer mt-1"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="absolute bottom-0 left-0 w-full bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 lg:p-4 shadow-[0_-4px_15px_rgba(0,0,0,0.05)] flex flex-col gap-2 z-30">
          {/* Persistent Credit Status Strip for signed-in non-admin users */}
          {user && profile && !isAdmin && (
            <div
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-[11px] font-bold border ${
                cleanCredits > 0
                  ? "bg-emerald-50/80 border-emerald-200/80 text-emerald-800"
                  : watermarkedCredits > 0
                    ? "bg-amber-50 border-amber-200 text-amber-900"
                    : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {cleanCredits > 0 ? (
                <>
                  <span className="flex items-center gap-1.5 truncate">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">
                      {cleanCredits} watermark-free{" "}
                      {cleanCredits === 1 ? "export" : "exports"} left
                    </span>
                  </span>
                  {watermarkedCredits > 0 && (
                    <span className="text-[10px] font-semibold text-emerald-700/80 flex-shrink-0">
                      +{watermarkedCredits} WM
                    </span>
                  )}
                </>
              ) : watermarkedCredits > 0 ? (
                <>
                  <span className="flex items-center gap-1.5 truncate">
                    <Info className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                    <span className="truncate">
                      Watermarked export &bull; {watermarkedCredits} left
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setUpgradeModal({
                        isOpen: true,
                        reason: "remove_watermark",
                      })
                    }
                    className="text-[10px] font-black text-amber-800 hover:text-amber-950 underline underline-offset-2 cursor-pointer flex-shrink-0"
                  >
                    Remove →
                  </button>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-1.5 truncate">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                    <span>0 exports left</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setUpgradeModal({ isOpen: true, reason: "no_credits" })
                    }
                    className="text-[10px] font-black text-red-700 hover:text-red-900 underline underline-offset-2 cursor-pointer flex-shrink-0"
                  >
                    Top Up →
                  </button>
                </>
              )}
            </div>
          )}

          {hasUnappliedChanges && (
            <button
              type="button"
              onClick={handlePreviewButtonClick}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 text-[11px] font-bold shadow-md animate-pulse cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Preview Changes
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenSaveDraft}
              disabled={isExporting || isSavingDraft || isLoadingDraft}
              title={
                canUseDrafts
                  ? "Save project to cloud drafts"
                  : "Pro feature — Save up to 2 cloud drafts"
              }
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 px-3.5 py-3.5 text-[11px] font-bold shadow-sm transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {!canUseDrafts ? (
                <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              ) : (
                <Save className="w-3.5 h-3.5 text-indigo-600" />
              )}
              <span>{activeDraftId ? "Update Draft" : "Save Draft"}</span>
            </button>

            <button
              onClick={handleExportButtonClick}
              disabled={
                isExporting ||
                checkingExportAccess ||
                isLoadingDraft ||
                committedPhotos.length === 0
              }
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r ${exportGradient} text-white py-3.5 text-[11px] font-bold shadow-md disabled:opacity-50 cursor-pointer`}
            >
              {checkingExportAccess ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking
                  plan...
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />{" "}
                  {isExporting ? "Exporting..." : "Export MP4"}
                </>
              )}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
