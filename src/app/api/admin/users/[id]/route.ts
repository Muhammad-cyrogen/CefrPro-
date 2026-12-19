import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { adminUpdateUser, findUserById } from "@/lib/db";

const AdminUserActionSchema = z.object({
  action: z.enum([
    "toggle_ban",
    "reset_password",
    "delete",
    "toggle_teacher",
    "toggle_pro",
  ]),
  new_password: z.string().min(6).max(100).optional(),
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
    const admin = await findUserById(session.userId, session);
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    if (id === admin.id) {
      return NextResponse.json(
        { error: "You cannot ban or delete your own admin account." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = AdminUserActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const result = await adminUpdateUser(
      id,
      parsed.data.action,
      parsed.data.new_password
    );
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin user action error:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}
