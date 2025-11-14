import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const quality = Number.parseInt(formData.get("quality") as string) || 80;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const compressedBuffer = await sharp(buffer)
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();

    return new NextResponse(new Blob([Buffer.from(compressedBuffer)]), {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Disposition": `attachment; filename="compressed-${file.name}"`,
      },
    });
  } catch (error) {
    console.error("Image compression error:", error);
    return NextResponse.json({ error: "Failed to compress image" }, { status: 500 });
  }
}
