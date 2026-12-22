import { NextRequest, NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    if (!process.env.FAL_KEY) return NextResponse.json({ error: "FAL_KEY is not configured." }, { status: 503 });
    fal.config({ credentials: process.env.FAL_KEY });
    const requestId = req.nextUrl.searchParams.get("requestId");
    const mode = req.nextUrl.searchParams.get("mode") || "image";
    if (!requestId) return NextResponse.json({ error: "requestId is required." }, { status: 400 });
    const model = mode === "image"
      ? (process.env.FAL_IMAGE_TO_VIDEO_MODEL || "fal-ai/kling-video/v3/standard/image-to-video")
      : (process.env.FAL_TEXT_TO_VIDEO_MODEL || "fal-ai/wan/v2.7/text-to-video");
    const status = await fal.queue.status(model, { requestId, logs: false });
    if (status.status === "COMPLETED") {
      const result = await fal.queue.result(model, { requestId });
      const data = result.data as Record<string, any>;
      const videoUrl = data.video?.url || data.video_url || data.output?.video?.url;
      return NextResponse.json({ status: "COMPLETED", videoUrl, data });
    }
    return NextResponse.json({ status: status.status });
  } catch (error) {
    console.error("Generation status error:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to check generation status." }, { status: 500 });
  }
}