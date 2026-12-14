import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyOtpAndResetPassword } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const ResetPasswordSchema = z.object({
  username: z.string().trim().min(3),
  code: z.string().trim().regex(/^\d{6}$/, "Code must be 6 digits"),
  new_password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `reset:${ip}`,
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many reset attempts. Please wait ${rl.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = ResetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const result = await verifyOtpAndResetPassword({
      username: parsed.data.username,
      code: parsed.data.code,
      newPassword: parsed.data.new_password,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Failed to reset password" },
      { status: 500 }
    );
  }
}
