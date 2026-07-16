"use client";

import { VIDEO_API } from "@/config/api";
import React, { useState } from "react";

export default function VideoCompressPage() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  // Storing raw file binary in state so it persists when the input unmounts
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [compressedVideoSrc, setCompressedVideoSrc] = useState<string | null>(
    null,
  );
  const [isCompressing, setIsCompressing] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // Handle local video selection for preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressedVideoSrc(null);
    setError(null);
    setProgress(0);

    setSelectedFile(file);
    setVideoSrc(URL.createObjectURL(file));
  };

  // Triggered when user clicks Compress
  const handleCompress = async () => {
    if (!selectedFile) {
      setError("Please select a video file first.");
      return;
    }

    setIsCompressing(true);
    setProgress(20);
    setError(null);

    const formData = new FormData();
    formData.append("file", selectedFile); // Key matches 'file: UploadFile' parameter in Python FastAPI

    try {
      setProgress(40);

      // CALL PYTHON API: Targeting your running Uvicorn/FastAPI process dynamically based on environment
      const response = await fetch(VIDEO_API.COMPRESS, {
        method: "POST",
        body: formData,
        // Headers are handled automatically by the browser for FormData streams
      });

      setProgress(75);

      if (!response.ok) {
        throw new Error(
          `Server Error (${response.status}): Failed to compress video.`,
        );
      }

      // Read binary video stream payload directly from Python's FileResponse
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      setCompressedVideoSrc(downloadUrl);

      setProgress(100);
    } catch (err: unknown) {
      setError(
        (err as Error).message || "An error occurred during network transit.",
      );
    } finally {
      setIsCompressing(false);
    }
  };

  return (
    <div className="p-8 bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-gray-100">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">Video Compressor</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Upload your video file to compress and reduce its file size using
            our Python microservice.
          </p>
        </div>

        {/* Upload Zone */}
        {!videoSrc ? (
          <label className="cursor-pointer border-2 border-dashed border-gray-400 dark:border-gray-600 p-12 flex flex-col items-center justify-center rounded-lg bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
            <span className="text-lg font-medium mb-1">
              Click to upload video
            </span>
            <span className="text-sm text-gray-500">MP4, WebM, or MOV</span>
            <input
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        ) : (
          /* Video Workspace Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Original Preview */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold mb-2">Original Video</h3>
              <video
                src={videoSrc}
                controls
                className="w-full h-48 bg-black rounded object-contain"
              />
              <button
                onClick={() => {
                  setVideoSrc(null);
                  setSelectedFile(null);
                  setCompressedVideoSrc(null);
                  setProgress(0);
                }}
                className="mt-3 text-sm text-red-500 hover:underline"
              >
                Remove video
              </button>
            </div>

            {/* Compressed Output Preview */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-semibold mb-2">Compressed Video</h3>
                {compressedVideoSrc ? (
                  <video
                    src={compressedVideoSrc}
                    controls
                    className="w-full h-48 bg-black rounded object-contain"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-gray-400">
                    {isCompressing
                      ? "Python processing video..."
                      : "Ready to compress"}
                  </div>
                )}
              </div>

              {compressedVideoSrc && (
                <a
                  href={compressedVideoSrc}
                  download="compressed-video.mp4"
                  className="mt-4 w-full text-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium block"
                >
                  Download Compressed Video
                </a>
              )}
            </div>
          </div>
        )}

        {/* Interaction Controls & Progress Bars */}
        {videoSrc && (
          <div className="space-y-4">
            {isCompressing && (
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            )}

            {error && (
              <p className="text-red-500 text-sm font-medium">{error}</p>
            )}

            {!compressedVideoSrc && (
              <button
                onClick={handleCompress}
                disabled={isCompressing}
                className={`px-6 py-2.5 rounded-lg text-white font-medium shadow transition-all ${
                  isCompressing
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                }`}
              >
                {isCompressing
                  ? "Compressing on Server..."
                  : "Start Compression"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
