import { NextRequest, NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    if (!process.env.FAL_KEY) return NextResponse.json({ error: "FAL_KEY is not configured on the server." }, { status: 503 });
    fal.config({ credentials: process.env.FAL_KEY });
    const form = await req.formData();
    const prompt = String(form.get("prompt") || "").trim();
    const mode = String(form.get("mode") || "image");
    const style = String(form.get("style") || "cinematic");
    const duration = Math.min(10, Math.max(5, Number(form.get("duration") || 5)));
    if (!prompt) return NextResponse.json({ error: "A prompt is required." }, { status: 400 });

    const enhancedPrompt = `${prompt}. Visual direction: ${style} animation, polished composition, coherent motion, detailed lighting.`;
    let model: string;
    let input: Record<string, unknown>;

    if (mode === "image") {
      const image = form.get("image");
      if (!(image instanceof File)) return NextResponse.json({ error: "An image is required." }, { status: 400 });
      if (image.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Image must be 10 MB or smaller." }, { status: 400 });
      const imageUrl = await fal.storage.upload(image);
      model = process.env.FAL_IMAGE_TO_VIDEO_MODEL || "fal-ai/kling-video/v3/standard/image-to-video";
      input = { start_image_url: imageUrl, prompt: enhancedPrompt, duration: String(duration) };
    } else {
      model = process.env.FAL_TEXT_TO_VIDEO_MODEL || "fal-ai/wan/v2.7/text-to-video";
      input = { prompt: enhancedPrompt };
    }

    const { request_id } = await fal.queue.submit(model, { input });
    return NextResponse.json({ requestId: request_id, model });
  } catch (error) {
    console.error("Generation submit error:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to start generation." }, { status: 500 });
  }
}