import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import {
  createGeneratedTest,
  findUnattemptedSharedTest,
  findUserById,
  getEffectiveDailyGenerations,
  incrementUserDailyGeneration,
  isUserProActive,
} from "@/lib/db";
import { generateTestWithAI } from "@/lib/gemini";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { DAILY_AI_LIMIT, getExamDurationSeconds } from "@/lib/scoring";
import { generateAndStoreListeningAudio } from "@/lib/tts";
import type { ClientExamPayload, GeneratedTestRecord } from "@/types";

function toClientExamPayload(test: GeneratedTestRecord): ClientExamPayload {
  return {
    id: test.id,
    exam_type: test.exam_type,
    level: test.level,
    skill: test.skill,
    topic: test.topic,
    question_count: test.questions_json.length,
    duration_seconds: getExamDurationSeconds(
      test.exam_type,
      test.questions_json.length
    ),
    passage_or_transcript: test.passage_or_transcript,
    audio_url: test.audio_url,
    questions: test.questions_json.map((q) => ({
      id: q.id,
      type: q.type,
      part: q.part,
      prompt: q.prompt,
      options: q.options,
    })),
    created_at: test.created_at,
  };
}

export const maxDuration = 60;

const GenerateSchema = z.object({
  exam_type: z.enum(["CEFR", "IELTS"]),
  level: z.enum(["A2", "B1", "B2", "C1", "Academic", "General"]),
  skill: z.enum(["Reading", "Listening", "Grammar"]),
  topic: z.string().trim().min(1).max(140).default("Random"),
  question_count: z.union([z.literal(10), z.literal(20), z.literal(40)]).default(10),
  force_new: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `generate:${ip}`,
      limit: 15,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many test requests. Please wait ${rl.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json(
        { error: "Please sign in to generate a test." },
        { status: 401 }
      );
    }

    const user = await findUserById(session.userId, session);
    if (!user || user.is_banned) {
      return NextResponse.json({ error: "Account unavailable." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = GenerateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid test parameters" },
        { status: 400 }
      );
    }

    const { exam_type, level, skill, topic, question_count, force_new } =
      parsed.data;

    // 1. SMART CACHING: Serve an unattempted test from the Shared Test Bank first (<1s, saves API quota)
    if (!force_new) {
      const cachedTest = await findUnattemptedSharedTest({
        userId: user.id,
        examType: exam_type,
        level,
        skill,
        topic,
        questionCount: question_count,
      });

      if (cachedTest) {
        return NextResponse.json({
          testId: cachedTest.id,
          exam: toClientExamPayload(cachedTest),
          source: "shared_bank",
          dailyRemaining: Math.max(
            0,
            DAILY_AI_LIMIT - getEffectiveDailyGenerations(user)
          ),
        });
      }
    }

    // 2. ANTI-SPAM DAILY LIMIT (3 new AI generations/day for Free; Unlimited for Pro & Admin)
    const usedToday = getEffectiveDailyGenerations(user);
    const hasPro = isUserProActive(user);
    if (!hasPro && usedToday >= DAILY_AI_LIMIT) {
      return NextResponse.json(
        {
          error: `Daily Free AI limit reached (${DAILY_AI_LIMIT}/${DAILY_AI_LIMIT}). Upgrade to CefrPro PRO for unlimited AI exams or use the Shared Test Bank!`,
        },
        { status: 429 }
      );
    }

    // 3. GENERATE WITH GEMINI 2.5 FLASH (or clean fallback when GEMINI_API_KEY is not set)
    const generated = await generateTestWithAI({
      examType: exam_type,
      level,
      skill,
      topic,
      questionCount: question_count,
    });

    const audioUrl =
      skill === "Listening"
        ? await generateAndStoreListeningAudio(generated.passage_or_transcript)
        : null;

    const saved = await createGeneratedTest({
      exam_type,
      level,
      skill,
      topic: generated.topic,
      passage_or_transcript: generated.passage_or_transcript,
      audio_url: audioUrl,
      questions_json: generated.questions,
    });

    const nextUsed = await incrementUserDailyGeneration(user);

    return NextResponse.json(
      {
        testId: saved.id,
        exam: toClientExamPayload(saved),
        source: generated.source,
        dailyRemaining: Math.max(0, DAILY_AI_LIMIT - nextUsed),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Test generation error:", error);
    return NextResponse.json(
      { error: "Unable to generate test right now. Please try again." },
      { status: 500 }
    );
  }
}
