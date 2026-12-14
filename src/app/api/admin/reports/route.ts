import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { deleteTestById, dismissReport, findUserById } from "@/lib/db";

const ReportActionSchema = z.object({
  action: z.enum(["delete_test", "dismiss_report"]),
  test_id: z.string().optional(),
  report_id: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const admin = await findUserById(session.userId, session);
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = ReportActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    if (parsed.data.action === "delete_test" && parsed.data.test_id) {
      await deleteTestById(parsed.data.test_id);
      return NextResponse.json({ ok: true });
    }

    if (parsed.data.action === "dismiss_report" && parsed.data.report_id) {
      await dismissReport(parsed.data.report_id);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Missing target id" }, { status: 400 });
  } catch (error) {
    console.error("Admin report action error:", error);
    return NextResponse.json(
      { error: "Failed to process moderation action" },
      { status: 500 }
    );
  }
}
