"use client";

import React, { useState, useRef } from "react";
import WaveSurfer from "wavesurfer.js";

export default function RemoveSilencePage() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [threshold, setThreshold] = useState(-40); // dB
  const [duration, setDuration] = useState(0.5); // seconds

  const waveformRef = useRef<HTMLDivElement | null>(null);
  const waveSurfer = useRef<WaveSurfer | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // --- Load waveform when video selected ---
  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError(null);
    setDownloadUrl(null);

    const url = URL.createObjectURL(file);

    if (waveSurfer.current) waveSurfer.current.destroy();

    waveSurfer.current = WaveSurfer.create({
      container: waveformRef.current!,
      waveColor: "#7cb8ff",
      progressColor: "#005cc8",
      height: 100,
    });

    waveSurfer.current.load(url);
  }

  // --- Upload + Remove silence ---
  async function handleProcess(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDownloadUrl(null);

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("Please select a video.");
      return;
    }

    setProcessing(true);

    try {
      const form = new FormData();
      form.append("video", file);
      form.append("threshold", threshold.toString());
      form.append("duration", duration.toString());

      const res = await fetch("/api/remove-silence", {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Processing error");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
    } catch (err:unknown
    ) {
      setError((err as Error).message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div style={{ padding: 20, maxWidth: 800 }}>
      <h1>Remove Silent Parts — Video</h1>

      {/* Select video */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleFileChange}
        disabled={processing}
      />

      {/* Waveform preview */}
      {fileName && (
        <>
          <p>Selected: {fileName}</p>

          <div
            ref={waveformRef}
            style={{
              width: "100%",
              height: 120,
              marginTop: 20,
              background: "#eef4ff",
              borderRadius: 8,
              padding: 10,
            }}
          ></div>

          {/* Settings */}
          <div style={{ marginTop: 20 }}>
            <label>Silence Threshold (dB): {threshold} dB</label>
            <input
              type="range"
              min="-80"
              max="0"
              value={threshold}
              onChange={(e) => setThreshold(parseInt(e.target.value))}
              style={{ width: "100%" }}
            />

            <label>Silence Duration (sec): {duration}s</label>
            <input
              type="range"
              min="0.1"
              max="2"
              step="0.1"
              value={duration}
              onChange={(e) => setDuration(parseFloat(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          <button
            onClick={handleProcess}
            disabled={processing}
            style={{
              marginTop: 20,
              padding: "10px 20px",
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            {processing ? "Processing..." : "Remove Silence"}
          </button>
        </>
      )}

      {/* Error */}
      {error && (
        <p style={{ color: "red", marginTop: 20 }}>
          <strong>Error:</strong> {error}
        </p>
      )}

      {/* Result */}
      {downloadUrl && (
        <div style={{ marginTop: 30 }}>
          <h3>Processed Video</h3>
          <a href={downloadUrl} download={`nosilence-${fileName}`}>
            Download
          </a>
          <video
            src={downloadUrl}
            controls
            style={{ width: "100%", marginTop: 10 }}
          ></video>
        </div>
      )}
    </div>
  );
}
