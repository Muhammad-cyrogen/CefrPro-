import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { joinClassroomByCode, listStudentClassrooms } from "@/lib/db";

const JoinSchema = z.object({
  join_code: z.string().trim().min(4, "Enter a valid group code").max(20),
});

export async function GET() {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const classrooms = await listStudentClassrooms(session.userId);
    return NextResponse.json({ classrooms });
  } catch (error) {
    console.error("Student classrooms GET error:", error);
    return NextResponse.json(
      { error: "Failed to load classrooms" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await req.json();
    const parsed = JoinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid join code" },
        { status: 400 }
      );
    }

    const res = await joinClassroomByCode(
      session.userId,
      parsed.data.join_code
    );
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 404 });
    }
    return NextResponse.json({ ok: true, classroomName: res.classroomName });
  } catch (error) {
    console.error("Join classroom error:", error);
    return NextResponse.json(
      { error: "Failed to join group" },
      { status: 500 }
    );
  }
}
