"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { Loader2, Trash2, Type, Video as VideoIcon } from "lucide-react";
import { PhotoPresetEditor } from "./PhotoPresetEditor";
import { LoadedComposition, PRESET_REGISTRY } from "../remotion/presetRegistry";

interface DynamicPresetClientProps {
  slug: string;
}

const VIDEO_ACCENT_STYLES = {
  indigo: {
    box: "bg-indigo-100 border-indigo-200",
    icon: "text-indigo-400",
    btn: "text-indigo-600",
  },
  teal: {
    box: "bg-teal-100 border-teal-200",
    icon: "text-teal-500",
    btn: "text-teal-600",
  },
  violet: {
    box: "bg-violet-100 border-violet-200",
    icon: "text-violet-500",
    btn: "text-violet-600",
  },
} as const;

export const DynamicPresetClient: React.FC<DynamicPresetClientProps> = ({
  slug,
}) => {
  const entry = PRESET_REGISTRY[slug];

  const [loaded, setLoaded] = useState<LoadedComposition | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [textValues, setTextValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (entry?.textControls) {
      for (const field of entry.textControls.fields) {
        initial[field.key] = field.defaultValue;
      }
    }
    return initial;
  });

  const [uploadedVideo, setUploadedVideo] = useState<string | null>(
    entry?.featureVideo?.defaultVideoUrl ?? null,
  );
  const [featureVideoStoragePath, setFeatureVideoStoragePath] = useState<
    string | null
  >(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!entry) return;
    let active = true;
    setLoaded(null);
    setLoadError(null);

    entry
      .load()
      .then((mod) => {
        if (active) setLoaded(mod);
      })
      .catch((err: unknown) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load template.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [entry]);

  useEffect(() => {
    const defaultUrl = entry?.featureVideo?.defaultVideoUrl;
    return () => {
      if (
        uploadedVideo &&
        uploadedVideo !== defaultUrl &&
        uploadedVideo.startsWith("blob:")
      ) {
        URL.revokeObjectURL(uploadedVideo);
      }
    };
  }, [uploadedVideo, entry]);

  const handleRestoreCustomTextValues = useCallback(
    (values: Record<string, string>) => {
      setTextValues((prev) => ({ ...prev, ...values }));
    },
    [],
  );

  const handleRestoreFeatureVideo = useCallback(
    (params: { url: string | null; storagePath: string | null }) => {
      setUploadedVideo(params.url);
      setFeatureVideoStoragePath(params.storagePath);
    },
    [],
  );

  const extraInputProps = useMemo(() => {
    const props: Record<string, unknown> = {};
    if (entry?.textControls) {
      Object.assign(props, textValues);
    }
    if (entry?.featureVideo) {
      props.videoUrl = uploadedVideo;
    }
    return Object.keys(props).length > 0 ? props : undefined;
  }, [entry, textValues, uploadedVideo]);

  if (!entry) {
    return (
      <div className="min-h-screen bg-[#FDFDFF] flex flex-col items-center justify-center p-6 text-center gap-3">
        <h1 className="text-xl font-black text-slate-900">
          Template Not Found
        </h1>
        <p className="text-xs text-slate-500">
          This template slug is not registered yet.
        </p>
        <Link
          href="/trends"
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
        >
          Browse Templates
        </Link>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#FDFDFF] flex flex-col items-center justify-center p-6 text-center gap-3">
        <h1 className="text-lg font-black text-slate-900">
          Could not load template
        </h1>
        <p className="text-xs text-red-500">{loadError}</p>
        <Link
          href="/trends"
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
        >
          Back to Trends
        </Link>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#FDFDFF] flex flex-col items-center justify-center p-6 gap-3">
        <Loader2 className="w-7 h-7 text-purple-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">
          Loading template editor...
        </p>
      </div>
    );
  }

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !entry.featureVideo) return;
    const tempUrl = URL.createObjectURL(file);
    if (
      uploadedVideo &&
      uploadedVideo !== entry.featureVideo.defaultVideoUrl &&
      uploadedVideo.startsWith("blob:")
    ) {
      URL.revokeObjectURL(uploadedVideo);
    }
    setUploadedVideo(tempUrl);
    setFeatureVideoStoragePath(null);
    if (videoInputRef.current) videoInputRef.current.value = "";
  };

  const removeVideo = () => {
    if (
      uploadedVideo &&
      entry.featureVideo &&
      uploadedVideo !== entry.featureVideo.defaultVideoUrl &&
      uploadedVideo.startsWith("blob:")
    ) {
      URL.revokeObjectURL(uploadedVideo);
    }
    setUploadedVideo(null);
    setFeatureVideoStoragePath(null);
  };

  let extraMediaControls: React.ReactNode = undefined;

  if (entry.textControls) {
    const tc = entry.textControls;
    const isFuchsia = tc.accentColor === "fuchsia";
    const iconColor = isFuchsia ? "text-fuchsia-600" : "text-amber-600";
    const focusRing = isFuchsia
      ? "focus:ring-fuchsia-500/20 focus:border-fuchsia-400"
      : "focus:ring-amber-500/20 focus:border-amber-400";

    const gridFields = tc.fields.filter((f) => !f.fullWidth);
    const fullFields = tc.fields.filter((f) => f.fullWidth);

    extraMediaControls = (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
            <Type className={`w-3.5 h-3.5 ${iconColor}`} />
            {tc.heading}
          </span>
          {tc.showReset ? (
            <button
              type="button"
              onClick={() => {
                const reset: Record<string, string> = {};
                for (const f of tc.fields) reset[f.key] = f.defaultValue;
                setTextValues(reset);
              }}
              className="text-[10px] font-bold text-amber-600 hover:underline cursor-pointer"
            >
              Reset
            </button>
          ) : tc.subtitle ? (
            <span className="text-[9px] font-medium text-slate-400">
              {tc.subtitle}
            </span>
          ) : null}
        </div>

        <div
          className={`grid ${tc.columns === 3 ? "grid-cols-3" : "grid-cols-2"} gap-2`}
        >
          {gridFields.map((field) => (
            <div key={field.key} className="space-y-1">
              {field.label && (
                <label className="text-[9px] font-bold uppercase text-slate-500">
                  {field.label}
                </label>
              )}
              <input
                type="text"
                value={textValues[field.key] ?? ""}
                onChange={(e) =>
                  setTextValues((prev) => ({
                    ...prev,
                    [field.key]: e.target.value,
                  }))
                }
                maxLength={field.maxLength}
                placeholder={field.placeholder}
                className={`w-full rounded-xl border px-2.5 py-2 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
                  field.accent
                    ? "border-amber-200 bg-amber-50/40 text-amber-700"
                    : "border-slate-200 bg-white text-slate-800"
                } ${focusRing}`}
              />
            </div>
          ))}
        </div>

        {fullFields.map((field) => (
          <div key={field.key} className="space-y-1">
            {field.label && (
              <label className="text-[9px] font-bold uppercase text-slate-500">
                {field.label}
              </label>
            )}
            <input
              type="text"
              value={textValues[field.key] ?? ""}
              onChange={(e) =>
                setTextValues((prev) => ({
                  ...prev,
                  [field.key]: e.target.value,
                }))
              }
              maxLength={field.maxLength}
              placeholder={field.placeholder}
              className={`w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${focusRing}`}
            />
          </div>
        ))}
      </div>
    );
  } else if (entry.featureVideo) {
    const fv = entry.featureVideo;
    const accent = VIDEO_ACCENT_STYLES[fv.accentColor];

    extraMediaControls = (
      <div className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
        <input
          type="file"
          ref={videoInputRef}
          onChange={handleVideoUpload}
          accept="video/mp4,video/x-m4v,video/*"
          className="hidden"
        />
        <button
          type="button"
          onClick={() => videoInputRef.current?.click()}
          className={`h-12 w-12 rounded-lg flex items-center justify-center overflow-hidden border flex-shrink-0 cursor-pointer ${accent.box}`}
        >
          {uploadedVideo ? (
            <video
              src={uploadedVideo}
              className="w-full h-full object-cover"
              muted
            />
          ) : (
            <VideoIcon className={`w-5 h-5 ${accent.icon}`} />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <h4 className="text-[11px] font-bold text-slate-700">{fv.heading}</h4>
          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className={`text-[10px] font-bold hover:underline cursor-pointer ${accent.btn}`}
          >
            {uploadedVideo ? fv.replaceLabel : fv.uploadLabel}
          </button>
        </div>
        {uploadedVideo && (
          <button
            type="button"
            onClick={removeVideo}
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <PhotoPresetEditor
      templateId={slug}
      compositionId={entry.compositionId}
      component={loaded.component}
      getTotalFrames={loaded.getTotalFrames}
      title={entry.title}
      audioName={entry.audioName}
      maxSlots={entry.maxSlots}
      slotLabels={entry.slotLabels}
      backHref={entry.backHref}
      isTrending={entry.isTrending}
      igCaption={entry.igCaption}
      exportGradient={entry.exportGradient}
      fallbackPhotos={entry.fallbackPhotos}
      mediaType={entry.mediaType}
      accept={entry.accept}
      appendMediaHash={entry.appendMediaHash}
      mediaPropName={entry.mediaPropName}
      extraInputProps={extraInputProps}
      extraMediaControls={extraMediaControls}
      customTextValues={entry.textControls ? textValues : undefined}
      onRestoreCustomTextValues={
        entry.textControls ? handleRestoreCustomTextValues : undefined
      }
      hasFeatureVideo={Boolean(entry.featureVideo)}
      featureVideoUrl={uploadedVideo}
      featureVideoDefaultUrl={entry.featureVideo?.defaultVideoUrl ?? null}
      featureVideoStoragePath={featureVideoStoragePath}
      onFeatureVideoStoragePathChange={setFeatureVideoStoragePath}
      onRestoreFeatureVideo={
        entry.featureVideo ? handleRestoreFeatureVideo : undefined
      }
    />
  );
};
