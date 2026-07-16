"use client";

import { VIDEO_API } from "@/config/api";
import React, { useState } from "react";

export default function AudioExtractPage() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAudioSrc(null);
    setError(null);
    setSelectedFile(file);
    setVideoSrc(URL.createObjectURL(file));
  };

  const handleExtractAudio = async () => {
    if (!selectedFile) return;

    setIsExtracting(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      // CALL PYTHON API: Targeting your running Uvicorn/FastAPI process dynamically based on environment
      const response = await fetch(VIDEO_API.AUDIO, {
        method: "POST",
        body: formData,
        // Headers are handled automatically by the browser for FormData streams
      });

      if (!response.ok) throw new Error("Failed to extract audio from video.");

      const blob = await response.blob();
      setAudioSrc(URL.createObjectURL(blob));
    } catch (err: unknown) {
      setError((err as Error).message || "An error occurred.");
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="p-8 bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-gray-100">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">Extract Audio from Video</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Convert your video files into MP3 audio tracks instantly.
          </p>
        </div>

        {!videoSrc ? (
          <label className="cursor-pointer border-2 border-dashed border-gray-400 dark:border-gray-600 p-12 flex flex-col items-center justify-center rounded-lg bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750">
            <span className="text-lg font-medium mb-1">
              Click to upload video
            </span>
            <input
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        ) : (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm space-y-4">
            <h3 className="font-semibold">Source Video</h3>
            <video
              src={videoSrc}
              controls
              className="w-full h-48 bg-black rounded object-contain"
            />

            <div className="flex gap-4">
              {!audioSrc && (
                <button
                  onClick={handleExtractAudio}
                  disabled={isExtracting}
                  className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium disabled:bg-gray-400"
                >
                  {isExtracting
                    ? "Extracting MP3..."
                    : "Convert to Audio (MP3)"}
                </button>
              )}
              <button
                onClick={() => {
                  setVideoSrc(null);
                  setSelectedFile(null);
                  setAudioSrc(null);
                }}
                className="text-sm text-red-500 hover:underline"
              >
                Remove
              </button>
            </div>
          </div>
        )}

        {audioSrc && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm space-y-4 border border-green-500">
            <h3 className="font-semibold text-green-600 dark:text-green-400">
              Extracted Audio Track
            </h3>
            <audio src={audioSrc} controls className="w-full" />
            <a
              href={audioSrc}
              download="extracted-audio.mp3"
              className="w-full text-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium block"
            >
              Download MP3 Audio
            </a>
          </div>
        )}

        {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
      </div>
    </div>
  );
}
