"use client";

import NextImage from "next/image";
import React, { useState } from "react";

interface ImageTool {
  title: string;
  icon: string;
  href: string;
}

export default function ImageResizePage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [resizedPreview, setResizedPreview] = useState<string | null>(null);
  const [resizedFile, setResizedFile] = useState<File | null>(null);
  const [width, setWidth] = useState<number>(800);
  const [height, setHeight] = useState<number>(600);
  const [loading, setLoading] = useState<boolean>(false);
  const [maintainRatio, setMaintainRatio] = useState<boolean>(true);
  const [originalDimensions, setOriginalDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const imageTools: ImageTool[] = [
    {
      title: "Image Compressor",
      icon: "🖼️",
      href: "/candidate/image/compress",
    },
    { title: "Image Cropper", icon: "✂️", href: "/candidate/image/crop" },
    { title: "Image Converter", icon: "🔄", href: "/candidate/image/convert" },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setOriginalFile(file);
      setOriginalPreview(url);
      setResizedPreview(null);
      setResizedFile(null);

      // Get original dimensions
      const img = new Image();
      img.onload = () => {
        setOriginalDimensions({ width: img.width, height: img.height });
        setWidth(img.width);
        setHeight(img.height);
      };
      img.src = url;
    }
  };

  const handleWidthChange = (newWidth: number) => {
    setWidth(newWidth);
    if (maintainRatio && originalDimensions) {
      const ratio = originalDimensions.height / originalDimensions.width;
      setHeight(Math.round(newWidth * ratio));
    }
  };

  const handleHeightChange = (newHeight: number) => {
    setHeight(newHeight);
    if (maintainRatio && originalDimensions) {
      const ratio = originalDimensions.width / originalDimensions.height;
      setWidth(Math.round(newHeight * ratio));
    }
  };

  const handleResize = () => {
    if (!originalFile || !originalPreview) return;
    setLoading(true);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const resized = new File([blob], `resized_${originalFile.name}`, {
            type: originalFile.type,
          });

          setResizedFile(resized);
          setResizedPreview(URL.createObjectURL(resized));
          setLoading(false);
        },
        originalFile.type,
        0.95,
      );
    };
    img.src = originalPreview;
  };

  const handleDownload = () => {
    if (!resizedFile || !resizedPreview) return;
    const link = document.createElement("a");
    link.href = resizedPreview;
    link.download = resizedFile.name;
    link.click();
  };

  const handleReset = () => {
    setOriginalFile(null);
    setOriginalPreview(null);
    setResizedPreview(null);
    setResizedFile(null);
    setOriginalDimensions(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800">
      <div className="flex gap-6 p-6 max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="flex-1">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2 flex items-center gap-3">
              📏 Image Resizer
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Resize images to custom dimensions instantly
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
            {!originalFile ? (
              <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-purple-300 dark:border-purple-600 rounded-xl cursor-pointer bg-purple-50 dark:bg-gray-700/50 hover:bg-purple-100 dark:hover:bg-gray-700 transition-all">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <svg
                    className="w-16 h-16 mb-4 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="mb-2 text-lg font-semibold text-gray-700 dark:text-gray-300">
                    Click to upload image
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    PNG, JPG, WEBP up to 10MB
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📁</span>
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white">
                        {originalFile.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {(originalFile.size / 1024 / 1024).toFixed(2)} MB
                        {originalDimensions &&
                          ` • ${originalDimensions.width} × ${originalDimensions.height}px`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 text-sm bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-all"
                  >
                    ✕ Remove
                  </button>
                </div>

                <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-700/50 dark:to-gray-700/30 rounded-lg border border-purple-200 dark:border-gray-600">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                      Resize Dimensions
                    </h3>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={maintainRatio}
                        onChange={(e) => setMaintainRatio(e.target.checked)}
                        className="w-4 h-4 accent-purple-600"
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        Lock ratio
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Width (px)
                      </label>
                      <input
                        type="number"
                        value={width}
                        onChange={(e) =>
                          handleWidthChange(Number(e.target.value))
                        }
                        className="w-full border-2 border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-800 focus:border-purple-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Height (px)
                      </label>
                      <input
                        type="number"
                        value={height}
                        onChange={(e) =>
                          handleHeightChange(Number(e.target.value))
                        }
                        className="w-full border-2 border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-800 focus:border-purple-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {!loading && !resizedFile && (
                  <button
                    onClick={handleResize}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-4 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    Resize Image
                  </button>
                )}

                {loading && (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    <span className="ml-3 text-purple-600 font-medium">
                      Resizing...
                    </span>
                  </div>
                )}

                {(originalPreview || resizedPreview) && (
                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {originalPreview && (
                      <div className="rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-600">
                        <div className="bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 p-3">
                          <h3 className="font-semibold text-gray-800 dark:text-white">
                            Original
                          </h3>
                          {originalDimensions && (
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {originalDimensions.width} ×{" "}
                              {originalDimensions.height}px
                            </p>
                          )}
                        </div>
                        <NextImage
                          src={originalPreview}
                          alt="Original"
                          width={800}
                          height={600}
                          unoptimized
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}

                    {resizedPreview && resizedFile && (
                      <div className="rounded-xl overflow-hidden border-2 border-purple-300 dark:border-purple-600">
                        <div className="bg-gradient-to-r from-purple-100 to-pink-200 dark:from-purple-700 dark:to-pink-600 p-3">
                          <h3 className="font-semibold text-gray-800 dark:text-white">
                            Resized
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {width} × {height}px
                          </p>
                        </div>
                        <NextImage
                          src={resizedPreview}
                          alt="Resized"
                          width={800}
                          height={600}
                          unoptimized
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}

                {resizedFile && (
                  <button
                    onClick={handleDownload}
                    className="w-full mt-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    Download Resized Image
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 space-y-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            More Image Tools
          </h2>
          {imageTools.map((tool, idx) => (
            <a
              key={idx}
              href={tool.href}
              className="block group bg-white dark:bg-gray-800 rounded-xl p-5 shadow-md hover:shadow-xl border border-gray-200 dark:border-gray-700 hover:border-purple-400 dark:hover:border-purple-500 transition-all transform hover:-translate-y-1"
            >
              <div className="flex items-center gap-4">
                <span className="text-4xl">{tool.icon}</span>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Click to use
                  </p>
                </div>
              </div>
            </a>
          ))}

          <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-6 text-white shadow-xl">
            <h3 className="font-bold text-lg mb-2">💡 Pro Tip</h3>
            <p className="text-sm opacity-90">
              Enable &quot;Lock ratio&quot; to maintain image proportions while
              resizing!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
