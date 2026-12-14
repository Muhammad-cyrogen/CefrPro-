import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { saveTestAttemptDraft } from "@/lib/db";

const DraftSchema = z.object({
  draft_answers: z.record(z.string(), z.string()),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = DraftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid draft payload" }, { status: 400 });
    }

    const saved = await saveTestAttemptDraft(
      session.userId,
      id,
      parsed.data.draft_answers
    );
    return NextResponse.json({ ok: saved });
  } catch (error) {
    console.error("Save draft error:", error);
    return NextResponse.json({ error: "Failed to save draft" }, { status: 500 });
  }
}
