"use client";

import { VIDEO_API } from "@/config/api";
import React, { useState } from "react";

const AVAILABLE_FORMATS = ["mp4", "mkv", "avi", "webm"];

export default function VideoConvertPage() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<string>("mp4");
  const [convertedVideoSrc, setConvertedVideoSrc] = useState<string | null>(
    null,
  );
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // Handle local video selection for preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset workflow states
    setConvertedVideoSrc(null);
    setError(null);
    setProgress(0);

    setSelectedFile(file);
    setVideoSrc(URL.createObjectURL(file));
  };

  // Triggered when user clicks Convert
  const handleConvert = async () => {
    if (!selectedFile) {
      setError("Please select a video file first.");
      return;
    }

    setIsConverting(true);
    setProgress(20);
    setError(null);

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("target_format", targetFormat); // Passes chosen extension to FastAPI

    try {
      setProgress(50);

      // CALL PYTHON API: Targeting your running Uvicorn/FastAPI process dynamically based on environment
      const response = await fetch(VIDEO_API.CONVERT, {
        method: "POST",
        body: formData,
        // Headers are handled automatically by the browser for FormData streams
      });
      
      setProgress(80);

      if (!response.ok) {
        throw new Error(
          `Server Error (${response.status}): Failed to convert video.`,
        );
      }

      // Capture binary conversion stream from FastAPI response
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      setConvertedVideoSrc(downloadUrl);

      setProgress(100);
    } catch (err: unknown) {
      setError(
        (err as Error).message || "An error occurred during video conversion.",
      );
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="p-8 bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-gray-100">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">Video Format Converter</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Convert your video files smoothly into different media formats.
          </p>
        </div>

        {/* Upload Zone */}
        {!videoSrc ? (
          <label className="cursor-pointer border-2 border-dashed border-gray-400 dark:border-gray-600 p-12 flex flex-col items-center justify-center rounded-lg bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
            <span className="text-lg font-medium mb-1">
              Click to upload video
            </span>
            <span className="text-sm text-gray-500">
              Any valid input format
            </span>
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
              <h3 className="font-semibold mb-2">Source Video</h3>
              <video
                src={videoSrc}
                controls
                className="w-full h-48 bg-black rounded object-contain"
              />
              <button
                onClick={() => {
                  setVideoSrc(null);
                  setSelectedFile(null);
                  setConvertedVideoSrc(null);
                  setProgress(0);
                }}
                className="mt-3 text-sm text-red-500 hover:underline"
              >
                Remove video
              </button>
            </div>

            {/* Converted Output Preview */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-semibold mb-2">Converted Video Preview</h3>
                {convertedVideoSrc ? (
                  <video
                    src={convertedVideoSrc}
                    controls
                    className="w-full h-48 bg-black rounded object-contain"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-gray-400">
                    {isConverting ? "Converting format..." : "Ready to convert"}
                  </div>
                )}
              </div>

              {convertedVideoSrc && (
                <a
                  href={convertedVideoSrc}
                  download={`converted-video.${targetFormat}`}
                  className="mt-4 w-full text-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium block"
                >
                  Download Converted Video
                </a>
              )}
            </div>
          </div>
        )}

        {/* Configuration Toolbar & Progress Display */}
        {videoSrc && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm space-y-4">
            {!convertedVideoSrc && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="format-select"
                    className="font-medium whitespace-nowrap"
                  >
                    Convert to:
                  </label>
                  <select
                    id="format-select"
                    value={targetFormat}
                    onChange={(e) => setTargetFormat(e.target.value)}
                    disabled={isConverting}
                    className="px-3 py-1.5 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {AVAILABLE_FORMATS.map((ext) => (
                      <option key={ext} value={ext}>
                        {ext.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleConvert}
                  disabled={isConverting}
                  className={`px-6 py-2 rounded-lg text-white font-medium shadow transition-all ${
                    isConverting
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600"
                  }`}
                >
                  {isConverting ? "Processing..." : "Convert Video"}
                </button>
              </div>
            )}

            {isConverting && (
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mt-2">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            )}

            {error && (
              <p className="text-red-500 text-sm font-medium mt-2">{error}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
