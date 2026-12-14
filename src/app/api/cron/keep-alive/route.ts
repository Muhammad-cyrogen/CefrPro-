import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(req: Request) {
  // Optional bearer check when CRON_SECRET is configured in Vercel
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "demo",
      timestamp: now,
    });
  }

  try {
    const sb = getSupabaseAdmin()!;
    const { error } = await sb.from("users").select("id").limit(1);
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message, timestamp: now },
        { status: 500 }
      );
    }
    return NextResponse.json({
      ok: true,
      mode: "supabase",
      timestamp: now,
    });
  } catch (error) {
    console.error("Keep-alive cron error:", error);
    return NextResponse.json(
      { ok: false, error: "Ping failed", timestamp: now },
      { status: 500 }
    );
  }
}
