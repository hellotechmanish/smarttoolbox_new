// src/pages/api/remove-silence.ts
import { NextApiRequest, NextApiResponse } from "next";
import formidable from "formidable";
import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import os from "os";
import { v4 as uuidv4 } from "uuid";

export const config = {
  api: {
    bodyParser: false,
  },
};

const TMP_DIR = path.join(os.tmpdir(), "smarttoolbox");

if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.status(405).end("Method Not Allowed");
    return;
  }

  const form = new formidable.IncomingForm({
    multiples: false,
    uploadDir: TMP_DIR,
    keepExtensions: true,
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("formidable error:", err);
      res.status(500).send("Upload error");
      return;
    }

    const file = (files as any).video;
    if (!file) {
      res.status(400).send("No video uploaded (field name must be 'video').");
      return;
    }

    const inputPath = file.path;
    const outName = `nosilence-${uuidv4()}.mp4`;
    const outputPath = path.join(TMP_DIR, outName);

    try {
      // Call the Python script that runs ffmpeg
      // Make sure `python3` or `python` is available in PATH
      await runPythonRemoveSilence(inputPath, outputPath);

      // stream back the file
      res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Disposition", `attachment; filename="${outName}"`);

      const stream = fs.createReadStream(outputPath);
      stream.pipe(res);

      stream.on("close", () => {
        // cleanup
        safeUnlink(inputPath);
        safeUnlink(outputPath);
      });

      stream.on("error", (sErr) => {
        console.error("stream error:", sErr);
        safeUnlink(inputPath);
        safeUnlink(outputPath);
      });
    } catch (pyErr) {
      console.error("processing error:", pyErr);
      safeUnlink(inputPath);
      safeUnlink(outputPath);
      res.status(500).send(String(pyErr));
    }
  });
}

function runPythonRemoveSilence(
  inputPath: string,
  outputPath: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    // try python3, fallback to python
    const pyCmd = process.env.PYTHON_CMD || "python3";

    const scriptPath = path.join(process.cwd(), "scripts", "remove_silence.py");
    if (!fs.existsSync(scriptPath)) {
      reject(
        new Error(
          "Python script not found at scripts/remove_silence.py. Add it to your project."
        )
      );
      return;
    }

    const args = [scriptPath, inputPath, outputPath];

    const child = spawn(pyCmd, args, { stdio: "inherit" });

    child.on("error", (err) => {
      reject(new Error(`Failed to start python: ${err.message}`));
    });

    child.on("close", (code) => {
      if (code === 0 && fs.existsSync(outputPath)) {
        resolve();
      } else {
        reject(new Error(`Python script exited with code ${code}`));
      }
    });
  });
}

function safeUnlink(p?: string) {
  try {
    if (p && fs.existsSync(p)) fs.unlinkSync(p);
  } catch (e) {
    /* ignore */
  }
}
