import { NextResponse } from "next/server";
import { getSessionPayload } from "@/lib/auth";
import { getTestById, startOrResumeTestAttempt } from "@/lib/db";
import { getExamDurationSeconds } from "@/lib/scoring";
import type { ClientExamPayload } from "@/types";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const test = await getTestById(id);
    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    const durationSeconds = getExamDurationSeconds(
      test.exam_type,
      test.questions_json.length
    );
    const attempt = await startOrResumeTestAttempt(
      session.userId,
      test.id,
      durationSeconds
    );

    // Anti-cheat: strip correct answers, evidence quotes, and explanations before sending to exam UI
    const payload: ClientExamPayload = {
      id: test.id,
      exam_type: test.exam_type,
      level: test.level,
      skill: test.skill,
      topic: test.topic,
      question_count: test.questions_json.length,
      duration_seconds: durationSeconds,
      passage_or_transcript: test.passage_or_transcript,
      audio_url: test.audio_url,
      questions: test.questions_json.map((q) => ({
        id: q.id,
        type: q.type,
        part: q.part,
        prompt: q.prompt,
        options: q.options,
      })),
      attempt,
      created_at: test.created_at,
    };

    return NextResponse.json({ exam: payload });
  } catch (error) {
    console.error("Get exam error:", error);
    return NextResponse.json(
      { error: "Failed to load exam." },
      { status: 500 }
    );
  }
}
