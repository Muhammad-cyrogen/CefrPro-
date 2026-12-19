import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import {
  findUserById,
  listUserWritingSubmissions,
  saveWritingSubmission,
} from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { countWords, gradeWritingWithAI } from "@/lib/writing";

export const maxDuration = 60;

const GradeWritingSchema = z.object({
  exam_type: z.enum(["CEFR", "IELTS"]),
  task_type: z.enum(["ielts_task1", "ielts_task2", "cefr_letter", "cefr_essay"]),
  prompt_title: z.string().trim().min(3).max(120),
  prompt_text: z.string().trim().min(15).max(1500),
  essay_text: z.string().trim().min(40, "Please write at least 40 characters before grading.").max(8000),
});

export async function GET() {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const submissions = await listUserWritingSubmissions(session.userId);
    return NextResponse.json({ submissions });
  } catch (error) {
    console.error("Writing GET error:", error);
    return NextResponse.json(
      { error: "Failed to load writing history" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `writing:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many writing checks. Please wait ${rl.retryAfterSeconds}s.` },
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
    const parsed = GradeWritingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid essay input" },
        { status: 400 }
      );
    }

    const wordCount = countWords(parsed.data.essay_text);
    const { evaluation, source } = await gradeWritingWithAI({
      examType: parsed.data.exam_type,
      taskType: parsed.data.task_type,
      promptText: parsed.data.prompt_text,
      essayText: parsed.data.essay_text,
    });

    const submission = await saveWritingSubmission({
      user_id: user.id,
      exam_type: parsed.data.exam_type,
      task_type: parsed.data.task_type,
      prompt_title: parsed.data.prompt_title,
      prompt_text: parsed.data.prompt_text,
      essay_text: parsed.data.essay_text,
      word_count: wordCount,
      evaluation,
    });

    return NextResponse.json({ submission, source }, { status: 201 });
  } catch (error) {
    console.error("Writing grade error:", error);
    return NextResponse.json(
      { error: "Failed to grade essay. Please try again." },
      { status: 500 }
    );
  }
}
