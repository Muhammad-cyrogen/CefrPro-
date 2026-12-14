import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import {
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

    const user = await findUserById(session.userId);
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
    const alreadyAttempted = await hasUserAttemptedTest(user.id, test.id);
    const isFirstAttempt = !alreadyAttempted;
    const earnedPoints = calculateEarnedPoints(
      correctCount,
      totalQuestions,
      test.level,
      isFirstAttempt
    );
    const estimatedGrade = estimateGrade(test.exam_type, test.level, accuracy);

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
      time_spent_seconds,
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
    });
  } catch (error) {
    console.error("Submit exam error:", error);
    return NextResponse.json(
      { error: "Failed to grade submission." },
      { status: 500 }
    );
  }
}
