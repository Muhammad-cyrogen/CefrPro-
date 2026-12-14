import { NextResponse } from "next/server";
import { getSessionPayload, toPublicUser } from "@/lib/auth";
import {
  findUserById,
  getLeaderboard,
  getSkillBreakdownForAllUsers,
  listAllUsers,
  listOpenReportsWithTests,
} from "@/lib/db";

export async function GET(req: Request) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentUser = await findUserById(session.userId, session);
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin only" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const periodParam = searchParams.get("period") || "all";
    const period =
      periodParam === "daily" ||
      periodParam === "weekly" ||
      periodParam === "monthly"
        ? periodParam
        : "all";

    const [users, leaderboard, skillBreakdowns, reports] = await Promise.all([
      listAllUsers(),
      getLeaderboard(period),
      getSkillBreakdownForAllUsers(),
      listOpenReportsWithTests(),
    ]);

    return NextResponse.json({
      summary: {
        totalUsers: users.length,
        activeStudents: users.filter((u) => u.role === "student" && !u.is_banned).length,
        totalTestsCompleted: users.reduce((s, u) => s + u.tests_completed, 0),
        openReports: reports.length,
      },
      users: users.map((u) => ({
        ...toPublicUser(u),
        skills: skillBreakdowns[u.id] ?? {
          Reading: { attempts: 0, accuracy: 0 },
          Listening: { attempts: 0, accuracy: 0 },
          Grammar: { attempts: 0, accuracy: 0 },
        },
      })),
      leaderboard,
      reports,
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return NextResponse.json(
      { error: "Failed to load admin dashboard" },
      { status: 500 }
    );
  }
}
