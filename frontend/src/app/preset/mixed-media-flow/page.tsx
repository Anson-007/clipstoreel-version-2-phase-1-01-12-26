"use client";

import React, { useState, useRef } from "react";
import {
  MixedMediaComposition,
  getMixedMediaTotalFrames,
} from "../../../remotion/MixedMediaComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";
import { Video as VideoIcon, Trash2 } from "lucide-react";

const DEFAULT_VIDEO = "/v1.mp4";

export default function MixedMediaPresetPage() {
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(
    DEFAULT_VIDEO,
  );
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const tempUrl = URL.createObjectURL(file);
    if (uploadedVideo && uploadedVideo !== DEFAULT_VIDEO) {
      URL.revokeObjectURL(uploadedVideo);
    }
    setUploadedVideo(tempUrl);
    if (videoInputRef.current) videoInputRef.current.value = "";
  };

  const removeVideo = () => {
    if (uploadedVideo && uploadedVideo !== DEFAULT_VIDEO) {
      URL.revokeObjectURL(uploadedVideo);
    }
    setUploadedVideo(null);
  };

  return (
    <PhotoPresetEditor
      templateId="mixed-media-flow"
      compositionId="MixedMediaComposition"
      component={MixedMediaComposition}
      getTotalFrames={getMixedMediaTotalFrames}
      title="Mixed Media"
      audioName="ReelAudio-7"
      maxSlots={24}
      mediaType="mixed"
      isTrending={false}
      igCaption="Mixed Media Flow ✨"
      exportGradient="from-indigo-600 via-purple-600 to-blue-600"
      extraInputProps={{ videoUrl: uploadedVideo }}
      extraMediaControls={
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
            className="h-12 w-12 rounded-lg bg-indigo-100 flex items-center justify-center overflow-hidden border border-indigo-200 flex-shrink-0 cursor-pointer"
          >
            {uploadedVideo ? (
              <video
                src={uploadedVideo}
                className="w-full h-full object-cover"
                muted
              />
            ) : (
              <VideoIcon className="w-5 h-5 text-indigo-400" />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <h4 className="text-[11px] font-bold text-slate-700">
              Background Video (1 Clip)
            </h4>
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              {uploadedVideo
                ? "Replace Background Video"
                : "Upload Background Video"}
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
      }
    />
  );
}
