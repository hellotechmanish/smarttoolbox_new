"use client";

import NextImage from "next/image";
import React, { useState } from "react";

interface ImageTool {
  title: string;
  icon: string;
  href: string;
}

export default function ImageConvertPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [currentFormat, setCurrentFormat] = useState<string>("");
  const [outputFormat, setOutputFormat] = useState<string>("png");
  const [isConverting, setIsConverting] = useState<boolean>(false);

  const imageTools: ImageTool[] = [
    {
      title: "Image Compressor",
      icon: "🖼️",
      href: "/candidate/image/compress",
    },
    { title: "Image Resizer", icon: "📏", href: "/candidate/image/resize" },
    { title: "Image Cropper", icon: "✂️", href: "/candidate/image/crop" },
  ];

  const formats = [
    { value: "png", label: "PNG", ext: ".png" },
    { value: "jpeg", label: "JPEG", ext: ".jpg" },
    { value: "webp", label: "WEBP", ext: ".webp" },
    { value: "bmp", label: "BMP", ext: ".bmp" },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
      setConvertedUrl(null);

      const ext = selected.name.split(".").pop()?.toLowerCase() || "";
      setCurrentFormat(ext);

      const defaultOutput = ext === "png" ? "jpeg" : "png";
      setOutputFormat(defaultOutput);
    }
  };

  const handleConvert = () => {
    if (!file || !previewUrl) return;
    setIsConverting(true);

    const img = document.createElement("img");
    img.src = previewUrl;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const converted = canvas.toDataURL(`image/${outputFormat}`);
      setConvertedUrl(converted);
      setIsConverting(false);
    };
  };

  const handleReset = () => {
    setFile(null);
    setPreviewUrl(null);
    setConvertedUrl(null);
    setCurrentFormat("");
  };

  const handleDownload = () => {
    if (!convertedUrl) return;
    const link = document.createElement("a");
    link.href = convertedUrl;
    link.download = `converted.${outputFormat}`;
    link.click();
  };

  return (
    <div className="h-screen bg-gradient-to-br from-orange-50 to-red-100 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
      <div className="flex gap-4 p-4 h-full max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <div className="mb-3">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              🔄 Image Converter
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Convert between JPG, PNG, WEBP, BMP
            </p>
          </div>

          <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 border border-gray-200 dark:border-gray-700 overflow-auto">
            {!file ? (
              <label className="flex flex-col items-center justify-center h-full border-2 border-dashed border-orange-300 dark:border-orange-600 rounded-lg cursor-pointer bg-orange-50 dark:bg-gray-700/50 hover:bg-orange-100 dark:hover:bg-gray-700 transition-all">
                <svg
                  className="w-12 h-12 mb-3 text-orange-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                <p className="text-base font-semibold text-gray-700 dark:text-gray-300">
                  Click to upload
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  PNG, JPG, WEBP, BMP
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="h-full flex flex-col">
                <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📁</span>
                    <div className="text-sm">
                      <p className="font-medium text-gray-800 dark:text-white">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Current: {currentFormat.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded hover:bg-red-200 dark:hover:bg-red-900/50 transition-all"
                  >
                    ✕ Remove
                  </button>
                </div>

                {!convertedUrl ? (
                  <div className="flex-1 flex gap-4">
                    <div className="flex-1">
                      <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600 h-full">
                        <div className="bg-gray-100 dark:bg-gray-700 px-3 py-2">
                          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                            Preview
                          </h3>
                        </div>
                        <div className="flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4 h-[calc(100%-40px)]">
                          <NextImage
                            src={previewUrl || ""}
                            alt="Preview"
                            width={800}
                            height={600}
                            unoptimized
                            className="max-w-full max-h-full object-contain rounded"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="w-64 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3">
                          Convert to:
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          {formats.map((format) => (
                            <button
                              key={format.value}
                              onClick={() => setOutputFormat(format.value)}
                              disabled={format.value === currentFormat}
                              className={`py-3 px-2 rounded-lg text-sm font-medium transition-all ${
                                outputFormat === format.value
                                  ? "bg-orange-500 text-white shadow-md"
                                  : format.value === currentFormat
                                    ? "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                                    : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
                              }`}
                            >
                              {format.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {!isConverting ? (
                        <button
                          onClick={handleConvert}
                          className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white px-4 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-red-700 transition-all shadow-lg mt-4"
                        >
                          Convert to {outputFormat.toUpperCase()}
                        </button>
                      ) : (
                        <div className="flex items-center justify-center py-3 mt-4">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600"></div>
                          <span className="ml-2 text-orange-600 text-sm font-medium">
                            Converting...
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex gap-4">
                    <div className="flex-1 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                      <div className="bg-gray-100 dark:bg-gray-700 px-3 py-2">
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                          Original - {currentFormat.toUpperCase()}
                        </h3>
                      </div>
                      <div className="flex items-center justify-center bg-gray-50 dark:bg-gray-900 h-[calc(100%-100px)]">
                        <NextImage
                          src={previewUrl || ""}
                          alt="Original"
                          width={800}
                          height={600}
                          unoptimized
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="flex-1 rounded-lg overflow-hidden border-2 border-orange-300 dark:border-orange-600">
                      <div className="bg-gradient-to-r from-orange-100 to-red-200 dark:from-orange-700 dark:to-red-600 px-3 py-2">
                        <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                          Converted - {outputFormat.toUpperCase()}
                        </h3>
                      </div>
                      <div className="flex items-center justify-center bg-gray-50 dark:bg-gray-900 h-[calc(100%-100px)]">
                        <NextImage
                          src={convertedUrl || ""}
                          alt="Converted"
                          width={800}
                          height={600}
                          unoptimized
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {convertedUrl && (
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <button
                      onClick={() => setConvertedUrl(null)}
                      className="bg-gray-500 text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-gray-600 transition-all"
                    >
                      Convert Again
                    </button>
                    <button
                      onClick={handleDownload}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2.5 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all"
                    >
                      Download
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-64 flex flex-col gap-3 overflow-auto">
          <h2 className="text-base font-bold text-gray-800 dark:text-white">
            More Tools
          </h2>
          {imageTools.map((tool, idx) => (
            <a
              key={idx}
              href={tool.href}
              className="block group bg-white dark:bg-gray-800 rounded-lg p-4 shadow-md hover:shadow-lg border border-gray-200 dark:border-gray-700 hover:border-orange-400 dark:hover:border-orange-500 transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{tool.icon}</span>
                <div>
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    {tool.title}
                  </h3>
                </div>
              </div>
            </a>
          ))}

          <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-lg p-4 text-white shadow-lg">
            <h3 className="font-bold text-sm mb-1">💡 Pro Tip</h3>
            <p className="text-xs opacity-90">
              WEBP gives the best balance between quality and size!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
