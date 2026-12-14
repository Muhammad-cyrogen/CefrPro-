import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { getTestById, reportTestQuestion } from "@/lib/db";

const ReportSchema = z.object({
  question_index: z.number().int().min(1).max(60),
  reason: z.string().trim().min(3).max(300).default("Incorrect or ambiguous AI question"),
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

    const { id } = await context.params;
    const test = await getTestById(id);
    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = ReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid report payload" }, { status: 400 });
    }

    const report = await reportTestQuestion({
      test_id: test.id,
      question_index: parsed.data.question_index,
      user_id: session.userId,
      reason: parsed.data.reason,
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    console.error("Report question error:", error);
    return NextResponse.json(
      { error: "Failed to submit report." },
      { status: 500 }
    );
  }
}
