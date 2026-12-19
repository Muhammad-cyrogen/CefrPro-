import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { createClassroomAssignment, findUserById } from "@/lib/db";

const AssignmentSchema = z.object({
  classroom_id: z.string().min(1),
  title: z.string().trim().min(3, "Assignment title is required").max(120),
  exam_type: z.enum(["CEFR", "IELTS"]),
  level: z.enum(["A2", "B1", "B2", "C1", "Academic", "General"]),
  skill: z.enum(["Reading", "Listening", "Grammar"]),
  topic: z.string().trim().min(1).max(60).default("Random"),
  question_count: z.union([z.literal(10), z.literal(20), z.literal(40)]).default(10),
  due_date: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await findUserById(session.userId, session);
    if (!user || (user.role !== "teacher" && user.role !== "admin")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = AssignmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid assignment" },
        { status: 400 }
      );
    }

    const assignment = await createClassroomAssignment({
      teacher_id: user.id,
      is_admin: user.role === "admin",
      ...parsed.data,
    });
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) {
    console.error("Create assignment error:", error);
    return NextResponse.json(
      { error: "Failed to assign homework" },
      { status: 500 }
    );
  }
}
