"use client";

import React, { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import getCroppedImg from "../../../../../../utils/cropImage"; 
import Image from "next/image";

export default function ImageCropPage() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);

  const onCropComplete = useCallback(
    (
      _: unknown,
      croppedAreaPixels: {
        x: number;
        y: number;
        width: number;
        height: number;
      },
    ) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    [],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageSrc(URL.createObjectURL(file));
  };

  const showCroppedImage = useCallback(async () => {
    try {
      if (!imageSrc || !croppedAreaPixels) return;
      const cropped = await getCroppedImg(imageSrc, croppedAreaPixels);
      setCroppedImage(cropped);
    } catch (e) {
      console.error(e);
    }
  }, [imageSrc, croppedAreaPixels]);

  return (
    <div className="p-8 bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-gray-100">
      {!imageSrc ? (
        <label className="cursor-pointer border-2 border-dashed border-gray-400 dark:border-gray-600 p-10 flex flex-col items-center justify-center rounded-lg bg-white dark:bg-gray-800">
          <p>Click to upload image</p>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      ) : (
        <div className="relative w-full h-[400px] bg-black">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>
      )}

      {imageSrc && (
        <div className="flex gap-4 mt-6">
          <button
            onClick={showCroppedImage}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Crop
          </button>
          
          {/* New: Download button appears next to crop button once the cropped image exists */}
          {croppedImage && (
            <a
              href={croppedImage}
              download="cropped-image.png"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors inline-flex items-center justify-center"
            >
              Download Image
            </a>
          )}
        </div>
      )}

      {croppedImage && (
        <div className="mt-6">
          <h2 className="mb-2 font-bold">Cropped Result:</h2>
          <Image
            src={croppedImage || "/images/placeholder.png"}
            alt="Cropped"
            className="w-64 h-64 object-cover rounded-lg border dark:border-gray-700"
            width={256}
            height={256}
            unoptimized 
          />
        </div>
      )}
    </div>
  );
}