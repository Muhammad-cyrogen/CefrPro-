import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { ExamLevel, ExamSkill, ExamType, TestQuestion } from "@/types";
import { generateFallbackTestContent } from "./fallback-tests";

const QuestionSchema = z.object({
  id: z.coerce.number().int().positive().default(1),
  type: z
    .enum(["mcq", "tfng", "gap_fill", "matching", "multi_select"])
    .catch("mcq"),
  prompt: z.string().min(3),
  options: z.array(z.string()).optional().default([]),
  evidence_quote: z.string().optional().default(""),
  correct_option_index: z.coerce.number().int().min(0).optional().default(0),
  correct_option_indices: z.array(z.coerce.number().int().min(0)).optional(),
  correct_answer_text: z.string().optional().default(""),
  accepted_answers: z.array(z.string()).optional(),
  explanation_en: z.string().optional().default("See the highlighted evidence quote in the passage."),
  explanation_uz: z.string().optional().default("Matndagi sariq belgilangan iqtibosga qarang."),
});

const GeneratedExamSchema = z.object({
  title: z.string().optional().default("Generated Exam"),
  resolved_topic: z.string().optional().default("Academic Topic"),
  passage_or_transcript: z.string().min(40),
  questions: z.array(QuestionSchema).min(1),
});

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 10 && !key.includes("your-gemini"));
}

export function getGeminiModelCandidates(): string[] {
  const candidates = [
    process.env.GEMINI_MODEL?.trim(),
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-2.5-flash",
  ].filter((m): m is string => Boolean(m));
  return Array.from(new Set(candidates));
}

export async function callGeminiJson(params: {
  contents:
    | string
    | Array<string | { inlineData: { data: string; mimeType: string } }>;
  temperature?: number;
}): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const models = getGeminiModelCandidates();
  let lastError: unknown = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: {
          responseMimeType: "application/json",
          temperature: params.temperature ?? 0.35,
        },
      });
      if (response.text) return response.text;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("404") || msg.includes("NOT_FOUND") || msg.includes("no longer available")) {
        console.warn(`[CefrPro Gemini] Model ${model} unavailable, trying next candidate...`);
        continue;
      }
      throw err;
    }
  }

  throw lastError ?? new Error("All Gemini models failed");
}

function verifyEvidenceQuoteInPassage(
  passage: string,
  quote: string
): string {
  if (!quote) return "";
  const lowerPassage = passage.toLowerCase();
  const cleanQuote = quote.trim().replace(/^["']|["']$/g, "");

  if (lowerPassage.includes(cleanQuote.toLowerCase())) {
    const startIdx = lowerPassage.indexOf(cleanQuote.toLowerCase());
    return passage.slice(startIdx, startIdx + cleanQuote.length);
  }

  const sentences = passage
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  const quoteWords = new Set(
    cleanQuote
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3)
  );

  let bestSentence = sentences[0] ?? cleanQuote;
  let bestScore = -1;

  for (const sentence of sentences) {
    const words = sentence.toLowerCase().split(/\W+/);
    let score = 0;
    for (const w of words) {
      if (quoteWords.has(w)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestSentence = sentence;
    }
  }

  return bestScore >= 2 ? bestSentence : cleanQuote;
}

async function generateSinglePartWithGemini(
  ai: GoogleGenAI,
  params: {
    examType: ExamType;
    level: ExamLevel;
    skill: ExamSkill;
    topic: string;
    questionCount: number;
    partNumber?: number;
  }
): Promise<{
  resolved_topic: string;
  passage_or_transcript: string;
  questions: TestQuestion[];
}> {
  const partLabel = params.partNumber
    ? `This is PART ${params.partNumber} of a 3-part Full Mock exam — write a completely distinct passage/angle.`
    : "";

  const resolvedTopicInstruction =
    params.topic === "Random"
      ? "Choose an engaging, authentic academic topic (e.g., Technology, Science, Environment, History, Business, or Psychology)."
      : `Focus strictly on the topic: "${params.topic}".`;

  const skillInstructions =
    params.skill === "Reading"
      ? `Write an authentic, multi-paragraph ${params.examType} ${params.level} reading passage (450–680 words) with labeled paragraphs (Paragraph A, Paragraph B, etc.) so Matching Headings works naturally.`
      : params.skill === "Listening"
      ? `Write a natural spoken ${params.examType} ${params.level} listening dialogue (400–600 words) clearly labeled with alternating speakers ("Host (Female):", "Expert (Male):").`
      : `Write a structured Grammar & Vocabulary context passage (250–400 words) illustrating the tested grammar rules and academic collocations at ${params.examType} ${params.level} level.`;

  const prompt = `You are a senior Cambridge/IELTS & CEFR Multilevel exam author.
Generate an authentic ${params.examType} (${params.level}) ${params.skill} section with EXACTLY ${params.questionCount} questions.
${partLabel}
${resolvedTopicInstruction}
${skillInstructions}

CRITICAL ANTI-HALLUCINATION RULES:
1. Mix authentic exam question types:
   - "mcq" (4 options, single choice)
   - "tfng" (options strictly ["True", "False", "Not Given"])
   - "gap_fill" (options: [], single-word answer directly from passage)
   - "matching" (4 concise paragraph/heading options, single best match)
   - "multi_select" (4–5 options, prompt asks to "Choose TWO", set "correct_option_indices" to an array of 2 zero-based indices, e.g. [0, 3])
2. For EVERY question, you MUST FIRST extract an EXACT VERBATIM substring "evidence_quote" directly copied word-for-word from "passage_or_transcript" that proves the answer.
3. ONLY AFTER extracting "evidence_quote", select "correct_option_index" (and "correct_option_indices" for multi_select) and "correct_answer_text".
4. Write a concise "explanation_en" (English) AND an accurate natural "explanation_uz" (Uzbek, Latin script).

Return ONLY valid JSON matching this exact structure:
{
  "title": "string",
  "resolved_topic": "string",
  "passage_or_transcript": "string",
  "questions": [
    {
      "id": 1,
      "type": "mcq" | "tfng" | "gap_fill" | "matching" | "multi_select",
      "prompt": "string",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "evidence_quote": "exact verbatim quote from passage_or_transcript",
      "correct_option_index": 0,
      "correct_option_indices": [0, 2],
      "correct_answer_text": "string",
      "accepted_answers": ["string"],
      "explanation_en": "string",
      "explanation_uz": "string"
    }
  ]
}`;

  const rawText = await callGeminiJson({
    contents: prompt,
    temperature: 0.4,
  });
  if (!rawText) throw new Error("Empty Gemini response");

  const validated = GeneratedExamSchema.parse(JSON.parse(rawText));

  const verifiedQuestions: TestQuestion[] = validated.questions.map(
    (q, index) => {
      const verifiedQuote = verifyEvidenceQuoteInPassage(
        validated.passage_or_transcript,
        q.evidence_quote
      );
      const normalizedOptions =
        q.type === "tfng"
          ? ["True", "False", "Not Given"]
          : q.type === "gap_fill"
          ? []
          : q.options.length >= 2
          ? q.options
          : [q.correct_answer_text, "None of the above"];

      const safeIndex =
        q.type === "gap_fill"
          ? 0
          : Math.min(
              Math.max(0, q.correct_option_index),
              Math.max(0, normalizedOptions.length - 1)
            );

      const safeMultiIndices =
        q.type === "multi_select"
          ? Array.from(
              new Set(
                (q.correct_option_indices?.length
                  ? q.correct_option_indices
                  : [safeIndex, Math.min(safeIndex + 1, normalizedOptions.length - 1)]
                ).filter((i) => i >= 0 && i < normalizedOptions.length)
              )
            ).sort((a, b) => a - b)
          : undefined;

      const canonicalText =
        q.type === "gap_fill"
          ? q.correct_answer_text
          : q.type === "multi_select" && safeMultiIndices
          ? safeMultiIndices
              .map((i) => normalizedOptions[i])
              .filter(Boolean)
              .join(" & ")
          : normalizedOptions[safeIndex] ?? q.correct_answer_text;

      return {
        id: index + 1,
        type: q.type,
        part: params.partNumber ?? 1,
        prompt: q.prompt,
        options: normalizedOptions,
        correct_option_index: safeIndex,
        correct_option_indices: safeMultiIndices,
        correct_answer_text: canonicalText,
        accepted_answers:
          q.type === "gap_fill"
            ? Array.from(
                new Set([q.correct_answer_text, ...(q.accepted_answers ?? [])])
              )
            : undefined,
        evidence_quote: verifiedQuote,
        explanation_en: q.explanation_en,
        explanation_uz: q.explanation_uz,
      };
    }
  );

  return {
    resolved_topic: validated.resolved_topic,
    passage_or_transcript: validated.passage_or_transcript,
    questions: verifiedQuestions,
  };
}

export async function generateTestWithAI(params: {
  examType: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  questionCount: number;
}): Promise<{
  topic: string;
  passage_or_transcript: string;
  questions: TestQuestion[];
  source: "gemini" | "fallback";
}> {
  if (!isGeminiConfigured()) {
    const fallback = generateFallbackTestContent(params);
    return { ...fallback, source: "fallback" };
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  try {
    // 100% AI 3-Part Full Mock (40 questions = 13 + 13 + 14 in parallel)
    if (params.questionCount >= 35) {
      const partSizes = [13, 13, params.questionCount - 26];
      const partTopics =
        params.topic === "Random"
          ? ["Technology", "Environment", "History & Science"]
          : [
              `${params.topic} — Foundations & Context`,
              `${params.topic} — Modern Applications`,
              `${params.topic} — Future Perspectives & Debates`,
            ];

      const parts = await Promise.all(
        partSizes.map((count, i) =>
          generateSinglePartWithGemini(ai, {
            ...params,
            topic: partTopics[i],
            questionCount: count,
            partNumber: i + 1,
          })
        )
      );

      let runningId = 1;
      const mergedQuestions: TestQuestion[] = [];
      const mergedPassages: string[] = [];

      parts.forEach((part, idx) => {
        mergedPassages.push(
          `=== PART ${idx + 1} ===\n\n${part.passage_or_transcript}`
        );
        for (const q of part.questions) {
          mergedQuestions.push({
            ...q,
            id: runningId++,
            part: idx + 1,
          });
        }
      });

      return {
        topic:
          params.topic === "Random"
            ? `${parts[0].resolved_topic} (Full 3-Part Mock)`
            : `${params.topic} (Full 3-Part Mock)`,
        passage_or_transcript: mergedPassages.join("\n\n"),
        questions: mergedQuestions,
        source: "gemini",
      };
    }

    const single = await generateSinglePartWithGemini(ai, params);
    return {
      topic: single.resolved_topic,
      passage_or_transcript: single.passage_or_transcript,
      questions: single.questions,
      source: "gemini",
    };
  } catch (error) {
    console.error("Gemini generation error, using fallback bank:", error);
    const fallback = generateFallbackTestContent(params);
    return { ...fallback, source: "fallback" };
  }
}
