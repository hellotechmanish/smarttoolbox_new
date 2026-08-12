"use client";

import NextImage from "next/image";
import Link from "next/link";
import React, { useState, useEffect, useRef } from "react";

interface ImageTool {
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
}

const PRESETS = [
  { label: "1080p (Full HD)", width: 1920, height: 1080 },
  { label: "720p (HD)", width: 1280, height: 720 },
  { label: "Instagram Square", width: 1080, height: 1080 },
  { label: "Twitter Post", width: 1200, height: 675 },
];

export default function ImageResizePage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [resizedPreview, setResizedPreview] = useState<string | null>(null);
  const [resizedFile, setResizedFile] = useState<File | null>(null);
  
  const [width, setWidth] = useState<number>(800);
  const [height, setHeight] = useState<number>(600);
  const [loading, setLoading] = useState<boolean>(false);
  const [maintainRatio, setMaintainRatio] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [originalDimensions, setOriginalDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (resizedPreview) URL.revokeObjectURL(resizedPreview);
    };
  }, [originalPreview, resizedPreview]);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;

    // Clean up previous URLs
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (resizedPreview) URL.revokeObjectURL(resizedPreview);

    const url = URL.createObjectURL(file);
    setOriginalFile(file);
    setOriginalPreview(url);
    setResizedPreview(null);
    setResizedFile(null);

    const img = new Image();
    img.onload = () => {
      setOriginalDimensions({ width: img.width, height: img.height });
      setWidth(img.width);
      setHeight(img.height);
    };
    img.src = url;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleWidthChange = (newWidth: number) => {
    const validWidth = Math.max(1, newWidth);
    setWidth(validWidth);
    if (maintainRatio && originalDimensions) {
      const ratio = originalDimensions.height / originalDimensions.width;
      setHeight(Math.round(validWidth * ratio));
    }
  };

  const handleHeightChange = (newHeight: number) => {
    const validHeight = Math.max(1, newHeight);
    setHeight(validHeight);
    if (maintainRatio && originalDimensions) {
      const ratio = originalDimensions.width / originalDimensions.height;
      setWidth(Math.round(validHeight * ratio));
    }
  };

  const applyPreset = (presetWidth: number, presetHeight: number) => {
    if (maintainRatio && originalDimensions) {
      handleWidthChange(presetWidth);
    } else {
      setWidth(presetWidth);
      setHeight(presetHeight);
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
      if (!ctx) {
        setLoading(false);
        return;
      }

      // Smooth resampling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setLoading(false);
            return;
          }
          const resized = new File([blob], `resized_${originalFile.name}`, {
            type: originalFile.type,
          });

          if (resizedPreview) URL.revokeObjectURL(resizedPreview);
          
          setResizedFile(resized);
          setResizedPreview(URL.createObjectURL(resized));
          setLoading(false);
        },
        originalFile.type,
        0.92
      );
    };
    img.src = originalPreview;
  };

  const handleDownload = () => {
    if (!resizedFile || !resizedPreview) return;
    const link = document.createElement("a");
    link.href = resizedPreview;
    link.download = resizedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (resizedPreview) URL.revokeObjectURL(resizedPreview);

    setOriginalFile(null);
    setOriginalPreview(null);
    setResizedPreview(null);
    setResizedFile(null);
    setOriginalDimensions(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const imageTools: ImageTool[] = [
    {
      title: "Image Compressor",
      description: "Reduce file size without quality loss",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
      ),
      href: "/candidate/image/compress",
    },
    {
      title: "Image Cropper",
      description: "Crop to custom aspect ratios",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1m0 0l-2 1m2-1v2.5M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5" />
        </svg>
      ),
      href: "/candidate/image/crop",
    },
    {
      title: "Image Converter",
      description: "Convert between PNG, JPG, WEBP",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      ),
      href: "/candidate/image/convert",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4 sm:px-6 transition-colors duration-200">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Content Area */}
        <main className="lg:col-span-8 space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
              <span className="p-2 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl">
                📐
              </span>
              Image Resizer
            </h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">
              Resize standard image formats with precise controls and instant preview.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            {!originalFile ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center w-full h-72 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                  isDragging
                    ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20"
                    : "border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 bg-slate-50/50 dark:bg-slate-800/40"
                }`}
              >
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <div className="p-4 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 rounded-full mb-4">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                    Click to upload <span className="font-normal text-slate-500">or drag and drop</span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Supports PNG, JPG, WEBP, GIF up to 10MB
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-6">
                {/* File Metadata Bar */}
                <div className="flex items-center justify-between p-4 bg-slate-100 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="p-2.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
                      📄
                    </div>
                    <div className="truncate">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 truncate text-sm">
                        {originalFile.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {(originalFile.size / 1024 / 1024).toFixed(2)} MB
                        {originalDimensions && ` • ${originalDimensions.width} × ${originalDimensions.height}px`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 text-xs font-medium bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors shrink-0"
                  >
                    Change Image
                  </button>
                </div>

                {/* Resize Controls */}
                <div className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                      Dimensions Setup
                    </h2>
                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={maintainRatio}
                        onChange={(e) => setMaintainRatio(e.target.checked)}
                        className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 dark:bg-slate-900"
                      />
                      Lock Aspect Ratio
                    </label>
                  </div>

                  {/* Input Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Width (px)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={width}
                        onChange={(e) => handleWidthChange(Number(e.target.value))}
                        className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Height (px)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={height}
                        onChange={(e) => handleHeightChange(Number(e.target.value))}
                        className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Presets */}
                  <div>
                    <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                      Quick Presets
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => applyPreset(preset.width, preset.height)}
                          className="px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md hover:border-indigo-500 dark:hover:border-indigo-500 text-slate-600 dark:text-slate-300 transition-colors"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Resize Trigger Button */}
                <button
                  onClick={handleResize}
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 text-white py-3 px-4 rounded-xl font-medium transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>Resize Image</span>
                  )}
                </button>

                {/* Previews Side-by-Side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                  {originalPreview && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <span>Original</span>
                        {originalDimensions && (
                          <span>{originalDimensions.width} × {originalDimensions.height}px</span>
                        )}
                      </div>
                      <div className="relative h-52 bg-slate-100 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center">
                        <NextImage
                          src={originalPreview}
                          alt="Original image preview"
                          fill
                          unoptimized
                          className="object-contain p-2"
                        />
                      </div>
                    </div>
                  )}

                  {resizedPreview && resizedFile ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <span className="text-indigo-600 dark:text-indigo-400 font-semibold">Resized Result</span>
                        <span>{width} × {height}px</span>
                      </div>
                      <div className="relative h-52 bg-slate-100 dark:bg-slate-950 rounded-xl overflow-hidden border border-indigo-200 dark:border-indigo-900/60 flex items-center justify-center">
                        <NextImage
                          src={resizedPreview}
                          alt="Resized image preview"
                          fill
                          unoptimized
                          className="object-contain p-2"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <span className="text-xs text-slate-400 font-medium">Preview Output</span>
                      <div className="h-52 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 text-xs text-center p-4">
                        Click &quot;Resize Image&quot; to view the result
                      </div>
                    </div>
                  )}
                </div>

                {/* Download CTA */}
                {resizedFile && (
                  <button
                    onClick={handleDownload}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-xl font-medium transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Resized Image
                  </button>
                )}
              </div>
            )}
          </div>
        </main>

        {/* Sidebar Tools Navigation */}
        <aside className="lg:col-span-4 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Related Tools
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Other image utilities available in your suite
            </p>
          </div>

          <div className="space-y-3">
            {imageTools.map((tool) => (
              <Link
                key={tool.title}
                href={tool.href}
                className="group block p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all hover:shadow-sm"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:group-hover:bg-indigo-950/50 dark:group-hover:text-indigo-400 rounded-lg transition-colors shrink-0">
                    {tool.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {tool.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="p-5 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl text-white shadow-sm space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">💡</span>
              <h3 className="font-bold text-sm">Pro Tip</h3>
            </div>
            <p className="text-xs leading-relaxed opacity-90">
              Check &quot;Lock Aspect Ratio&quot; before tweaking width or height to automatically maintain proportions and avoid stretching image pixels.
            </p>
          </div>
        </aside>

      </div>
    </div>
  );
}