import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { saveUserPlacementLevel } from "@/lib/db";
import {
  evaluatePlacementSubmission,
  getClientPlacementPayload,
} from "@/lib/placement-bank";

const SubmitPlacementSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0).max(5)),
});

export async function GET() {
  return NextResponse.json({
    placement: getClientPlacementPayload(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SubmitPlacementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid placement submission format." },
        { status: 400 }
      );
    }

    const result = evaluatePlacementSubmission(parsed.data.answers);

    // Save diagnosed level to profile if user is signed in
    const session = await getSessionPayload();
    let savedToProfile = false;
    if (session?.userId) {
      savedToProfile = await saveUserPlacementLevel(
        session.userId,
        result.savedBadgeLabel
      );
    }

    return NextResponse.json({
      result,
      savedToProfile,
    });
  } catch (error) {
    console.error("Placement submit error:", error);
    return NextResponse.json(
      { error: "Failed to evaluate placement test." },
      { status: 500 }
    );
  }
}
