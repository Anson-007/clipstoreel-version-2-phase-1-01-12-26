"use client";

import React, { useState, useRef } from "react";
import {
  TranquilRushComposition,
  getTranquilRushTotalFrames,
} from "../../../remotion/TranquilRushComposition";
import { PhotoPresetEditor } from "../../../components/PhotoPresetEditor";
import { Video as VideoIcon, Trash2 } from "lucide-react";

const DEFAULT_VIDEO = "/defaults/tranquil-rush/1.mp4";

export default function TranquilRushPresetPage() {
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
      templateId="tranquil-rush"
      compositionId="TranquilRushComposition"
      component={TranquilRushComposition}
      getTotalFrames={getTranquilRushTotalFrames}
      mediaType="mixed"
      isTrending={false}
      exportGradient="from-teal-500 via-indigo-500 to-purple-600"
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
            className="h-12 w-12 rounded-lg bg-teal-100 flex items-center justify-center overflow-hidden border border-teal-200 flex-shrink-0 cursor-pointer"
          >
            {uploadedVideo ? (
              <video
                src={uploadedVideo}
                className="w-full h-full object-cover"
                muted
              />
            ) : (
              <VideoIcon className="w-5 h-5 text-teal-500" />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <h4 className="text-[11px] font-bold text-slate-700">
              Intro / Feature Video (1 Clip)
            </h4>
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="text-[10px] font-bold text-teal-600 hover:underline cursor-pointer"
            >
              {uploadedVideo ? "Replace Video Clip" : "Upload Video Clip"}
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
