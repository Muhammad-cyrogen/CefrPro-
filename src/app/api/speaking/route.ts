import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import {
  findUserById,
  listUserSpeakingSubmissions,
  saveSpeakingSubmission,
} from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { gradeSpeakingWithAI } from "@/lib/speaking";

export const maxDuration = 60;

const SpeakingSubmitSchema = z.object({
  exam_type: z.enum(["CEFR", "IELTS"]),
  part: z.enum(["part1", "part2", "part3", "cefr_speaking"]),
  prompt_title: z.string().trim().min(3).max(150),
  prompt_text: z.string().trim().min(10).max(1500),
  transcript_text: z.string().max(6000).default(""),
  duration_seconds: z.number().int().min(1).max(300).default(30),
  audio_base64: z.string().max(6_500_000).optional(),
  audio_mime_type: z.string().max(60).optional(),
});

export async function GET() {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const submissions = await listUserSpeakingSubmissions(session.userId);
    return NextResponse.json({ submissions });
  } catch (error) {
    console.error("Speaking GET error:", error);
    return NextResponse.json(
      { error: "Failed to load speaking history" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `speaking:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many speaking evaluations. Wait ${rl.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await findUserById(session.userId, session);
    if (!user || user.is_banned) {
      return NextResponse.json({ error: "Account unavailable" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = SpeakingSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid speaking payload" },
        { status: 400 }
      );
    }

    if (
      !parsed.data.audio_base64 &&
      parsed.data.transcript_text.trim().length < 15
    ) {
      return NextResponse.json(
        { error: "Please record audio or enter a spoken transcript first." },
        { status: 400 }
      );
    }

    const { evaluation, source } = await gradeSpeakingWithAI({
      examType: parsed.data.exam_type,
      part: parsed.data.part,
      promptText: parsed.data.prompt_text,
      transcriptText: parsed.data.transcript_text,
      durationSeconds: parsed.data.duration_seconds,
      audioBase64: parsed.data.audio_base64,
      audioMimeType: parsed.data.audio_mime_type,
    });

    const submission = await saveSpeakingSubmission({
      user_id: user.id,
      exam_type: parsed.data.exam_type,
      part: parsed.data.part,
      prompt_title: parsed.data.prompt_title,
      prompt_text: parsed.data.prompt_text,
      transcript_text: parsed.data.transcript_text,
      duration_seconds: parsed.data.duration_seconds,
      evaluation,
    });

    return NextResponse.json({ submission, source }, { status: 201 });
  } catch (error) {
    console.error("Speaking POST error:", error);
    return NextResponse.json(
      { error: "Failed to grade speaking recording." },
      { status: 500 }
    );
  }
}
