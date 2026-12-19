import { NextResponse } from "next/server";
import { getSessionPayload } from "@/lib/auth";
import { getUserAnalytics } from "@/lib/db";

export async function GET() {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const analytics = await getUserAnalytics(session.userId);
    return NextResponse.json({ analytics });
  } catch (error) {
    console.error("Analytics GET error:", error);
    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500 }
    );
  }
}
