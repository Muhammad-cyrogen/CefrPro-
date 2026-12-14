import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import {
  deleteVocabularyWord,
  listSavedVocabulary,
  saveVocabularyWord,
} from "@/lib/db";

const SaveWordSchema = z.object({
  word: z.string().trim().min(1).max(80),
  translation_uz: z.string().trim().min(1).max(200),
  context_sentence: z.string().trim().max(400).optional(),
});

export async function GET() {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const words = await listSavedVocabulary(session.userId);
    return NextResponse.json({ words });
  } catch (error) {
    console.error("Vocabulary GET error:", error);
    return NextResponse.json(
      { error: "Failed to load vocabulary" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await req.json();
    const parsed = SaveWordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid word" },
        { status: 400 }
      );
    }
    const saved = await saveVocabularyWord({
      user_id: session.userId,
      word: parsed.data.word,
      translation_uz: parsed.data.translation_uz,
      context_sentence: parsed.data.context_sentence,
    });
    return NextResponse.json({ word: saved }, { status: 201 });
  } catch (error) {
    console.error("Vocabulary POST error:", error);
    return NextResponse.json(
      { error: "Failed to save word" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing word id" }, { status: 400 });
    }
    await deleteVocabularyWord(session.userId, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Vocabulary DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete word" },
      { status: 500 }
    );
  }
}
