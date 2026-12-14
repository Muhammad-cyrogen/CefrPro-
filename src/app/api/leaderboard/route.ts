import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const periodParam = searchParams.get("period") || "all";
    const period =
      periodParam === "daily" ||
      periodParam === "weekly" ||
      periodParam === "monthly"
        ? periodParam
        : "all";

    const entries = await getLeaderboard(period);
    return NextResponse.json({ period, entries });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json(
      { error: "Failed to load leaderboard" },
      { status: 500 }
    );
  }
}
