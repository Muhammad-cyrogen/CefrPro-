import { NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie, toPublicUser } from "@/lib/auth";
import { createUser, findUserByUsername } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const RegisterSchema = z.object({
  first_name: z.string().trim().min(2, "First name must be at least 2 characters").max(50),
  last_name: z.string().trim().min(2, "Last name must be at least 2 characters").max(50),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30)
    .regex(/^[a-zA-Z0-9_.-]+$/, "Username can only contain letters, numbers, _, ., -"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  telegram_username: z.string().trim().max(40).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `register:${ip}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts from this network. Please retry in ${rl.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const existing = await findUserByUsername(parsed.data.username);
    if (existing) {
      return NextResponse.json(
        { error: "This username is already taken. Please choose another." },
        { status: 409 }
      );
    }

    const user = await createUser({
      first_name: parsed.data.first_name,
      last_name: parsed.data.last_name,
      username: parsed.data.username,
      password: parsed.data.password,
      telegram_username: parsed.data.telegram_username,
      role: "student",
    });

    await setSessionCookie(user.id, user.role, {
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
    });

    return NextResponse.json(
      { user: toPublicUser(user) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Failed to register account. Please try again." },
      { status: 500 }
    );
  }
}
