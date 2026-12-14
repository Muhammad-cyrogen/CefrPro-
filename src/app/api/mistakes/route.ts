import { NextResponse } from "next/server";
import { getSessionPayload } from "@/lib/auth";
import { listUserMistakes } from "@/lib/db";

export async function GET() {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const mistakes = await listUserMistakes(session.userId);
    return NextResponse.json({ mistakes });
  } catch (error) {
    console.error("Mistakes API error:", error);
    return NextResponse.json(
      { error: "Failed to load mistakes" },
      { status: 500 }
    );
  }
}
