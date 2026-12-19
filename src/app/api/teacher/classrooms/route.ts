import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import {
  createClassroom,
  deleteClassroomById,
  findUserById,
  listTeacherClassrooms,
} from "@/lib/db";

const CreateClassroomSchema = z.object({
  name: z.string().trim().min(2, "Group name must be at least 2 characters").max(80),
  target_level: z.string().trim().min(2).max(40).default("CEFR B2"),
});

async function requireTeacherOrAdmin() {
  const session = await getSessionPayload();
  if (!session) return null;
  const user = await findUserById(session.userId, session);
  if (!user || user.is_banned) return null;
  if (user.role !== "teacher" && user.role !== "admin") return null;
  return user;
}

export async function GET() {
  try {
    const user = await requireTeacherOrAdmin();
    if (!user) {
      return NextResponse.json(
        { error: "Forbidden: Teacher or Admin access required" },
        { status: 403 }
      );
    }
    const classrooms = await listTeacherClassrooms(
      user.id,
      user.role === "admin"
    );
    return NextResponse.json({ classrooms });
  } catch (error) {
    console.error("Teacher classrooms GET error:", error);
    return NextResponse.json(
      { error: "Failed to load classrooms" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireTeacherOrAdmin();
    if (!user) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json();
    const parsed = CreateClassroomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid group details" },
        { status: 400 }
      );
    }

    const classroom = await createClassroom({
      teacher_id: user.id,
      name: parsed.data.name,
      target_level: parsed.data.target_level,
    });
    return NextResponse.json({ classroom }, { status: 201 });
  } catch (error) {
    console.error("Teacher classrooms POST error:", error);
    return NextResponse.json(
      { error: "Failed to create classroom" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireTeacherOrAdmin();
    if (!user) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing classroom id" }, { status: 400 });
    }
    await deleteClassroomById(user.id, id, user.role === "admin");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Teacher classrooms DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete classroom" },
      { status: 500 }
    );
  }
}
