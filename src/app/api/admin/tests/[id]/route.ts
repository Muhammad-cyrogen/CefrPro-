import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import {
  findUserById,
  getTestById,
  updateTestQuestionAndVerify,
} from "@/lib/db";

const UpdateQuestionSchema = z.object({
  question_index: z.number().int().min(1),
  prompt: z.string().trim().min(5),
  options: z.array(z.string()).default([]),
  correct_option_index: z.number().int().min(0).default(0),
  correct_answer_text: z.string().trim().min(1),
  accepted_answers: z.array(z.string()).optional(),
  evidence_quote: z.string().trim().min(3),
  explanation_en: z.string().trim().min(3),
  explanation_uz: z.string().trim().min(3),
  mark_verified: z.boolean().default(true),
  report_id: z.string().optional(),
});

async function requireAdmin() {
  const session = await getSessionPayload();
  if (!session) return null;
  const user = await findUserById(session.userId, session);
  if (!user || user.role !== "admin") return null;
  return user;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id } = await context.params;
    const test = await getTestById(id);
    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }
    return NextResponse.json({ test });
  } catch (error) {
    console.error("Admin get test error:", error);
    return NextResponse.json(
      { error: "Failed to load test" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id } = await context.params;
    const body = await req.json();
    const parsed = UpdateQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid question update" },
        { status: 400 }
      );
    }

    const res = await updateTestQuestionAndVerify({
      testId: id,
      questionIndex: parsed.data.question_index,
      updatedQuestion: {
        prompt: parsed.data.prompt,
        options: parsed.data.options,
        correct_option_index: parsed.data.correct_option_index,
        correct_answer_text: parsed.data.correct_answer_text,
        accepted_answers: parsed.data.accepted_answers,
        evidence_quote: parsed.data.evidence_quote,
        explanation_en: parsed.data.explanation_en,
        explanation_uz: parsed.data.explanation_uz,
      },
      markVerified: parsed.data.mark_verified,
      reportId: parsed.data.report_id,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true, test: res.test });
  } catch (error) {
    console.error("Admin update question error:", error);
    return NextResponse.json(
      { error: "Failed to save question edit" },
      { status: 500 }
    );
  }
}
