// src/app/api/candidate/video/remove-silence/route.ts
import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import os from "os";
import { v4 as uuidv4 } from "uuid";

const TMP_DIR = path.join(os.tmpdir(), "smarttoolbox");
if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });

export async function POST(req: NextRequest) {
  let inputPath: string | null = null;
  let outputPath: string | null = null;

  try {
    // 1. Parse standard Web FormData instead of using formidable
    const formData = await req.formData();
    const file = formData.get("video") as File | null;

    if (!file) {
      return new NextResponse(
        "No video uploaded (field name must be 'video').",
        { status: 400 },
      );
    }

    // 2. Setup temporary paths
    const extension = path.extname(file.name) || ".mp4";
    const inName = `input-${uuidv4()}${extension}`;
    const outName = `nosilence-${uuidv4()}.mp4`;

    inputPath = path.join(TMP_DIR, inName);
    outputPath = path.join(TMP_DIR, outName);

    // 3. Write the incoming file stream to the temp disk location
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.promises.writeFile(inputPath, buffer);

    // 4. Call your Python script child process
    await runPythonRemoveSilence(inputPath, outputPath);

    // 5. Create a readable stream from the processed video file
    const fileStream = fs.createReadStream(outputPath);

    // Convert Node.js ReadStream to a Web ReadableStream
    const webStream = new ReadableStream({
      start(controller) {
        fileStream.on("data", (chunk) => controller.enqueue(chunk));
        fileStream.on("end", () => {
          controller.close();
          // Cleanup files on successful stream completion
          if (inputPath) safeUnlink(inputPath);
          if (outputPath) safeUnlink(outputPath);
        });
        fileStream.on("error", (err) => {
          controller.error(err);
          if (inputPath) safeUnlink(inputPath);
          if (outputPath) safeUnlink(outputPath);
        });
      },
      cancel() {
        fileStream.destroy();
        if (inputPath) safeUnlink(inputPath);
        if (outputPath) safeUnlink(outputPath);
      },
    });

    // 6. Return the video stream response with correct headers
    return new NextResponse(webStream, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${outName}"`,
      },
    });
  } catch (error) {
    console.error("Processing error:", error);
    if (inputPath) safeUnlink(inputPath);
    if (outputPath) safeUnlink(outputPath);
    return new NextResponse(String(error), { status: 500 });
  }
}

function runPythonRemoveSilence(
  inputPath: string,
  outputPath: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const pyCmd = process.env.PYTHON_CMD || "python3";
    const scriptPath = path.join(process.cwd(), "scripts", "remove_silence.py");

    if (!fs.existsSync(scriptPath)) {
      reject(
        new Error(
          "Python script not found at scripts/remove_silence.py. Add it to your project.",
        ),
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
  } catch (error: unknown) {
    /* ignore */
    console.error("Error occurred while unlinking file:", error);
  }
}
