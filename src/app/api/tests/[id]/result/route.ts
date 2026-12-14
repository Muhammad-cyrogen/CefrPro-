import { NextResponse } from "next/server";
import { getSessionPayload } from "@/lib/auth";
import { getLatestResultForUserAndTest, getTestById } from "@/lib/db";
import { isQuestionAnswerCorrect } from "@/lib/scoring";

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
    const [test, result] = await Promise.all([
      getTestById(id),
      getLatestResultForUserAndTest(session.userId, id),
    ]);

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }
    if (!result) {
      return NextResponse.json(
        { error: "You have not completed this test yet." },
        { status: 404 }
      );
    }

    const reviewQuestions = test.questions_json.map((q) => {
      const userAnswerRaw = result.user_answers[String(q.id)] ?? "";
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
      test: {
        id: test.id,
        exam_type: test.exam_type,
        level: test.level,
        skill: test.skill,
        topic: test.topic,
        passage_or_transcript: test.passage_or_transcript,
        audio_url: test.audio_url,
      },
      result,
      questions: reviewQuestions,
    });
  } catch (error) {
    console.error("Get result error:", error);
    return NextResponse.json(
      { error: "Failed to load review." },
      { status: 500 }
    );
  }
}
