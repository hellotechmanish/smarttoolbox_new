"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
// ✅ 1. Import IMAGE_API instead of VIDEO_API
import { IMAGE_API } from "@/config/api";

export default function ImageCompressPage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [compressedFile, setCompressedFile] = useState<Blob | null>(null);
  const [compressionLevel, setCompressionLevel] = useState<number>(80);
  const [loading, setLoading] = useState<boolean>(false);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [compressedPreview, setCompressedPreview] = useState<string | null>(null);

  // Cleanup Object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (compressedPreview) URL.revokeObjectURL(compressedPreview);
    };
  }, [originalPreview, compressedPreview]);

  // Handle file select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (compressedPreview) URL.revokeObjectURL(compressedPreview);

      setOriginalFile(file);
      setOriginalPreview(URL.createObjectURL(file));
      setCompressedFile(null);
      setCompressedPreview(null);
    }
  };

  // Handle compress API call
  const handleCompress = async () => {
    if (!originalFile) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("file", originalFile);
    // ✅ 2. Send quality parameter to the backend
    formData.append("quality", compressionLevel.toString());

    try {
      // ✅ 3. Route request to IMAGE_API.COMPRESS
      const res = await fetch(IMAGE_API.COMPRESS, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Compression failed");
      }

      const blob = await res.blob();
      const previewUrl = URL.createObjectURL(blob);

      if (compressedPreview) URL.revokeObjectURL(compressedPreview);

      setCompressedFile(blob);
      setCompressedPreview(previewUrl);
    } catch (err) {
      console.error("Compression error:", err);
      alert(err instanceof Error ? err.message : "Failed to compress image");
    } finally {
      setLoading(false);
    }
  };

  // Download compressed image
  const handleDownload = () => {
    if (!compressedFile || !originalFile || !compressedPreview) return;
    const link = document.createElement("a");
    link.href = compressedPreview;
    link.download = `compressed_${originalFile.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (compressedPreview) URL.revokeObjectURL(compressedPreview);

    setOriginalFile(null);
    setOriginalPreview(null);
    setCompressedFile(null);
    setCompressedPreview(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
          🖼️ Image Compressor
        </h1>

        {!originalFile ? (
          <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-blue-400 rounded-xl cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-700 transition">
            <p className="text-gray-700 dark:text-gray-300 mb-2">
              Click to upload an image
            </p>
            <p className="text-sm text-gray-500">
              PNG, JPG, or WEBP (max 10MB)
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="font-medium text-gray-800 dark:text-white">
                  {originalFile.name}
                </p>
                <p className="text-sm text-gray-500">
                  {(originalFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                onClick={handleReset}
                className="px-3 py-2 text-sm bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
              >
                ✕ Remove
              </button>
            </div>

            {/* Compression Slider */}
            <div className="mb-6">
              <div className="flex justify-between mb-2">
                <span className="text-gray-700 dark:text-gray-300">
                  Compression Quality
                </span>
                <span className="font-semibold text-blue-600">
                  {compressionLevel}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                step={10}
                value={compressionLevel}
                onChange={(e) => setCompressionLevel(Number(e.target.value))}
                className="w-full cursor-pointer accent-blue-600"
              />
            </div>

            {!loading && !compressedFile && (
              <button
                onClick={handleCompress}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-indigo-700 transition"
              >
                Compress Image
              </button>
            )}

            {loading && (
              <div className="flex items-center justify-center py-6">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-blue-600 font-medium">Compressing...</span>
              </div>
            )}

            {/* Preview */}
            {(originalPreview || compressedPreview) && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {originalPreview && (
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
                      Original
                    </h3>
                    <Image
                      src={originalPreview}
                      alt="Original image"
                      width={400}
                      height={400}
                      unoptimized
                      className="rounded-xl border border-gray-200 dark:border-gray-700 object-contain w-full h-auto"
                    />
                  </div>
                )}

                {compressedPreview && (
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
                      Compressed
                    </h3>
                    <Image
                      src={compressedPreview}
                      alt="Compressed image"
                      width={400}
                      height={400}
                      unoptimized
                      className="rounded-xl border border-gray-200 dark:border-gray-700 object-contain w-full h-auto"
                    />
                  </div>
                )}
              </div>
            )}

            {compressedFile && (
              <button
                onClick={handleDownload}
                className="w-full mt-6 bg-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-600 transition"
              >
                Download Compressed Image
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}