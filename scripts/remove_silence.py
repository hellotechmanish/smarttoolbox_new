#!/usr/bin/env python3
# scripts/remove_silence.py
import sys
import subprocess
import shutil
import os

def usage():
    print("Usage: remove_silence.py <input_path> <output_path>")
    sys.exit(2)

if __name__ == "__main__":
    if len(sys.argv) != 3:
        usage()

    inp = sys.argv[1]
    out = sys.argv[2]

    # check ffmpeg exists
    ffmpeg = shutil.which("ffmpeg") or shutil.which("ffmpeg.exe")
    if not ffmpeg:
        print("ffmpeg not found on PATH. Please install ffmpeg.", file=sys.stderr)
        sys.exit(3)

    # Adjust the filter parameters if you want
    # - start_periods=1: start removing after first silence
    # - start_duration=0.5: silence length threshold (seconds)
    # - start_threshold=-40dB: silence threshold
    af = "silenceremove=start_periods=1:start_duration=0.5:start_threshold=-40dB"

    cmd = [
        ffmpeg,
        "-y",
        "-i", inp,
        "-af", af,
        "-map", "0:v",  # keep the video stream mapped (so we remove corresponding frames)
        "-map", "0:a",  # keep audio processed
        out
    ]

    print("Running ffmpeg:", " ".join(cmd))
    try:
        proc = subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        print("ffmpeg done.")
        sys.exit(0)
    except subprocess.CalledProcessError as e:
        print("ffmpeg failed:", e.stderr.decode("utf-8", errors="ignore"), file=sys.stderr)
        if os.path.exists(out):
            try:
                os.remove(out)
            except:
                pass
        sys.exit(4)
