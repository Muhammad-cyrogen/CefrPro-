import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import {
  finalizeTestAttempt,
  findUserById,
  getTestById,
  hasUserAttemptedTest,
  saveTestResultAndUpdateUser,
} from "@/lib/db";
import {
  calculateEarnedPoints,
  estimateGrade,
  isQuestionAnswerCorrect,
} from "@/lib/scoring";

const SubmitSchema = z.object({
  answers: z.record(z.string(), z.string()),
  time_spent_seconds: z.number().int().min(0).max(14400).default(0),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await findUserById(session.userId, session);
    if (!user || user.is_banned) {
      return NextResponse.json({ error: "Account unavailable" }, { status: 403 });
    }

    const { id } = await context.params;
    const test = await getTestById(id);
    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = SubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
    }

    const { answers, time_spent_seconds } = parsed.data;
    const totalQuestions = test.questions_json.length;
    let correctCount = 0;

    for (const q of test.questions_json) {
      const userAnswer = answers[String(q.id)];
      if (isQuestionAnswerCorrect(q, userAnswer)) {
        correctCount += 1;
      }
    }

    const accuracy =
      totalQuestions > 0
        ? Number(((correctCount / totalQuestions) * 100).toFixed(1))
        : 0;
    const { timeSpentSeconds, isTimedOut } = await finalizeTestAttempt(
      user.id,
      test.id,
      time_spent_seconds
    );
    const alreadyAttempted = await hasUserAttemptedTest(user.id, test.id);
    const isFirstAttempt = !alreadyAttempted;
    const earnedPoints = calculateEarnedPoints(
      correctCount,
      totalQuestions,
      test.level,
      isFirstAttempt,
      isTimedOut
    );
    const estimatedGrade = estimateGrade(
      test.exam_type,
      test.level,
      accuracy,
      totalQuestions
    );

    const savedResult = await saveTestResultAndUpdateUser({
      user_id: user.id,
      test_id: test.id,
      user_answers: answers,
      correct_answers: correctCount,
      total_questions: totalQuestions,
      accuracy,
      earned_points: earnedPoints,
      estimated_grade: estimatedGrade,
      is_first_attempt: isFirstAttempt,
      time_spent_seconds: timeSpentSeconds,
    });

    const reviewQuestions = test.questions_json.map((q) => {
      const userAnswerRaw = answers[String(q.id)] ?? "";
      const isCorrect = isQuestionAnswerCorrect(q, userAnswerRaw);
      let userAnswerLabel = userAnswerRaw;
      if (q.type === "multi_select" && userAnswerRaw !== "") {
        userAnswerLabel = userAnswerRaw
          .split(",")
          .map((s) => q.options[Number(s.trim())])
          .filter(Boolean)
          .join(" & ");
      } else if (q.type !== "gap_fill" && userAnswerRaw !== "") {
        const idx = Number(userAnswerRaw);
        if (!Number.isNaN(idx) && q.options[idx]) {
          userAnswerLabel = q.options[idx];
        }
      }
      return {
        ...q,
        user_answer_raw: userAnswerRaw,
        user_answer_label: userAnswerLabel || "Not answered",
        is_correct: isCorrect,
      };
    });

    return NextResponse.json({
      resultId: savedResult.id,
      testId: test.id,
      correct_answers: correctCount,
      total_questions: totalQuestions,
      accuracy,
      earned_points: earnedPoints,
      estimated_grade: estimatedGrade,
      is_first_attempt: isFirstAttempt,
      timed_out: isTimedOut,
      review: {
        test: {
          id: test.id,
          exam_type: test.exam_type,
          level: test.level,
          skill: test.skill,
          topic: test.topic,
          passage_or_transcript: test.passage_or_transcript,
          audio_url: test.audio_url,
        },
        result: savedResult,
        questions: reviewQuestions,
      },
    });
  } catch (error) {
    console.error("Submit exam error:", error);
    return NextResponse.json(
      { error: "Failed to grade submission." },
      { status: 500 }
    );
  }
}
