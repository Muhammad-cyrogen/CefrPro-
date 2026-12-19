import { NextResponse } from "next/server";
import { getSessionPayload, toPublicUser } from "@/lib/auth";
import {
  findUserById,
  getEffectiveDailyGenerations,
  getLeaderboard,
  getUserResultsWithTests,
} from "@/lib/db";
import { isGeminiConfigured } from "@/lib/gemini";
import { DAILY_AI_LIMIT, estimateUserOverallLevel } from "@/lib/scoring";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const user = await findUserById(session.userId, session);
    if (!user || user.is_banned) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const [leaderboard, recentResults] = await Promise.all([
      getLeaderboard("all"),
      getUserResultsWithTests(user.id),
    ]);

    const rankEntry = leaderboard.find((e) => e.user_id === user.id);
    const usedToday = getEffectiveDailyGenerations(user);

    return NextResponse.json({
      user: toPublicUser(user),
      stats: {
        estimatedLevel:
          user.tests_completed === 0 && user.target_goal
            ? user.target_goal
            : estimateUserOverallLevel(
                user.weighted_score,
                user.average_accuracy
              ),
        placementLevel: user.target_goal ?? null,
        rank: rankEntry?.rank ?? leaderboard.length + 1,
        totalStudents: leaderboard.length,
        dailyLimit: DAILY_AI_LIMIT,
        dailyUsed: usedToday,
        dailyRemaining: Math.max(0, DAILY_AI_LIMIT - usedToday),
      },
      recentResults,
      system: {
        supabaseConnected: isSupabaseConfigured(),
        geminiConnected: isGeminiConfigured(),
      },
    });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
