import { NextResponse } from "next/server";
import { getLeaderboardPaginated } from "@/lib/db";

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

    const page = Number(searchParams.get("page") || "1") || 1;
    const limit = Number(searchParams.get("limit") || "25") || 25;

    const { entries, pagination } = await getLeaderboardPaginated(
      period,
      page,
      limit
    );
    return NextResponse.json({ period, entries, pagination });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json(
      { error: "Failed to load leaderboard" },
      { status: 500 }
    );
  }
}
