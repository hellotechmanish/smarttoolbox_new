"use client";

import Link from "next/link";

export default function CandidateHomePage() {
  const tools = [
    // 🖼️ Image Tools
    {
      title: "Image Compressor",
      description: "Reduce image file size without losing quality.",
      href: "/candidate/image/compress",
      icon: "🖼️",
    },
    {
      title: "Image Resizer",
      description: "Resize images to custom dimensions instantly.",
      href: "/candidate/image/resize",
      icon: "📏",
    },
    {
      title: "Image Cropper",
      description: "Crop your images to focus on key elements.",
      href: "/candidate/image/crop",
      icon: "✂️",
    },
    {
      title: "Image Converter",
      description: "Convert images between JPG, PNG, WEBP, etc.",
      href: "/candidate/image/convert",
      icon: "🔄",
    },

    // 📄 PDF Tools
    {
      title: "PDF Merger",
      description: "Combine multiple PDF files into one.",
      href: "/candidate/pdf/merge",
      icon: "📄",
    },
    {
      title: "PDF Splitter",
      description: "Split PDF pages into separate files easily.",
      href: "/candidate/pdf/split",
      icon: "✂️",
    },
    {
      title: "PDF Compressor",
      description: "Reduce the size of your PDF documents.",
      href: "/candidate/pdf/compress",
      icon: "📉",
    },
    {
      title: "PDF to Word Converter",
      description: "Convert your PDF documents into editable Word files.",
      href: "/candidate/pdf/to-word",
      icon: "📝",
    },

    // 🎬 Video Tools
    {
      title: "Video Compressor",
      description: "Compress videos while maintaining quality.",
      href: "/candidate/video/compress",
      icon: "🎬",
    },
    {
      title: "Video Converter",
      description: "Convert video formats like MP4, MOV, MKV, etc.",
      href: "/candidate/video/convert",
      icon: "🔁",
    },
    {
      title: "Video Cutter",
      description: "Trim or cut unwanted parts from your videos.",
      href: "/candidate/video/cut",
      icon: "✂️",
    },
    {
      title: "Video to Audio",
      description: "Extract audio (MP3) from any video file.",
      href: "/candidate/video/to-audio",
      icon: "🎧",
    },

    // 🎵 Audio Tools
    {
      title: "Audio Compressor",
      description: "Compress audio files to reduce file size.",
      href: "/candidate/audio/compress",
      icon: "🎵",
    },
    {
      title: "Audio Converter",
      description: "Convert audio formats (MP3, WAV, OGG, etc.).",
      href: "/candidate/audio/convert",
      icon: "🎚️",
    },
    {
      title: "Audio Trimmer",
      description: "Cut and trim audio clips precisely.",
      href: "/candidate/audio/trim",
      icon: "✂️",
    },
    {
      title: "Audio Joiner",
      description: "Merge multiple audio tracks into one file.",
      href: "/candidate/audio/join",
      icon: "➕",
    },

    // 📝 Text Tools
    {
      title: "Text Formatter",
      description: "Format, beautify, and clean up text easily.",
      href: "/candidate/text/formatter",
      icon: "📝",
    },
    {
      title: "Case Converter",
      description: "Convert text to UPPERCASE, lowercase, Title Case, etc.",
      href: "/candidate/text/case-converter",
      icon: "🔠",
    },
    {
      title: "Remove Duplicates",
      description: "Remove duplicate lines or words from your text.",
      href: "/candidate/text/remove-duplicates",
      icon: "🚮",
    },
    {
      title: "Word Counter",
      description: "Count words, characters, and lines instantly.",
      href: "/candidate/text/word-counter",
      icon: "🔢",
    },

    // 🔗 QR & Barcode Tools
    {
      title: "QR Code Generator",
      description: "Create QR codes for links, text, or contacts.",
      href: "/candidate/qr/generator",
      icon: "🔗",
    },
    {
      title: "QR Code Scanner",
      description: "Scan QR codes directly from images or webcam.",
      href: "/candidate/qr/scanner",
      icon: "📸",
    },
    {
      title: "Barcode Generator",
      description: "Generate product barcodes quickly.",
      href: "/candidate/barcode/generator",
      icon: "🏷️",
    },

    // 🧮 Utility Tools
    {
      title: "JSON Formatter",
      description: "Validate and prettify your JSON data.",
      href: "/candidate/json/formatter",
      icon: "🧩",
    },
    {
      title: "Base64 Encoder/Decoder",
      description: "Encode or decode Base64 text easily.",
      href: "/candidate/base64",
      icon: "🔐",
    },
    {
      title: "Color Picker",
      description: "Pick and copy colors with HEX, RGB, and HSL values.",
      href: "/candidate/color/picker",
      icon: "🎨",
    },
    {
      title: "Unit Converter",
      description: "Convert length, weight, temperature, and more.",
      href: "/candidate/unit/converter",
      icon: "📏",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-all duration-300">
      <div className="mt-1 px-5">
        <h1 className="text-3xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Welcome to Candidate Dashboard 🎯
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Explore all available tools and services below.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool, index) => (
            <Link
              key={index}
              href={tool.href}
              className="group p-6 bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{tool.icon}</span>
              </div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {tool.title}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {tool.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
