import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { ExamLevel, ExamSkill, ExamType, TestQuestion } from "@/types";
import { generateFallbackTestContent } from "./fallback-tests";

const QuestionSchema = z.object({
  id: z.number().int().positive(),
  type: z.enum(["mcq", "tfng", "gap_fill"]),
  prompt: z.string().min(5),
  options: z.array(z.string()).default([]),
  evidence_quote: z.string().min(5),
  correct_option_index: z.number().int().min(0).default(0),
  correct_answer_text: z.string().min(1),
  accepted_answers: z.array(z.string()).optional(),
  explanation_en: z.string().min(5),
  explanation_uz: z.string().min(5),
});

const GeneratedExamSchema = z.object({
  title: z.string().min(3),
  resolved_topic: z.string().min(2),
  passage_or_transcript: z.string().min(80),
  questions: z.array(QuestionSchema).min(1),
});

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 10 && !key.includes("your-gemini"));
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

  // Fallback: match the longest overlapping sentence in the passage so highlighting always works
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

  // Keep single-request count concise for Vercel 60s timeout reliability
  const chunkSize = params.questionCount > 20 ? 20 : params.questionCount;
  const resolvedTopicInstruction =
    params.topic === "Random"
      ? "Choose an engaging, authentic academic topic (e.g., Technology, Science, Environment, History, Business, or Psychology)."
      : `Focus strictly on the topic: "${params.topic}".`;

  const skillInstructions =
    params.skill === "Reading"
      ? `Write an authentic, multi-paragraph ${params.examType} ${params.level} reading passage (450–700 words) with clear academic structure.`
      : params.skill === "Listening"
      ? `Write a natural spoken ${params.examType} ${params.level} listening dialogue or lecture transcript (400–600 words) clearly labeled with speakers (e.g., "Interviewer:", "Dr. Patel:").`
      : `Write a structured Grammar & Vocabulary context passage (250–400 words) illustrating the tested grammar rules and academic collocations at ${params.examType} ${params.level} level, then test students on those rules and vocabulary.`;

  const prompt = `You are a senior Cambridge/IELTS & CEFR Multilevel exam author.
Generate an authentic ${params.examType} (${params.level}) ${params.skill} test with EXACTLY ${chunkSize} questions.
${resolvedTopicInstruction}
${skillInstructions}

CRITICAL ANTI-HALLUCINATION RULES:
1. Mix question types naturally: ~50% "mcq" (4 options), ~30% "tfng" (options strictly ["True", "False", "Not Given"]), and ~20% "gap_fill" (empty options array [], single-word answer from passage).
2. For EVERY question, you MUST FIRST extract an EXACT VERBATIM substring "evidence_quote" directly copied word-for-word from "passage_or_transcript" that proves the answer.
3. ONLY AFTER extracting "evidence_quote", select "correct_option_index" (0-based for mcq/tfng, 0 for gap_fill) and "correct_answer_text".
4. Write a concise, clear "explanation_en" (English) AND an accurate natural "explanation_uz" (Uzbek, Latin script) explaining why the answer is right and referencing the quote.

Return ONLY valid JSON matching this exact structure:
{
  "title": "string",
  "resolved_topic": "string",
  "passage_or_transcript": "string",
  "questions": [
    {
      "id": 1,
      "type": "mcq" | "tfng" | "gap_fill",
      "prompt": "string",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "evidence_quote": "exact verbatim quote from passage_or_transcript",
      "correct_option_index": 0,
      "correct_answer_text": "string",
      "accepted_answers": ["string"],
      "explanation_en": "string",
      "explanation_uz": "string"
    }
  ]
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.4,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Empty Gemini response");
    }

    const parsedJson = JSON.parse(rawText);
    const validated = GeneratedExamSchema.parse(parsedJson);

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

        return {
          id: index + 1,
          type: q.type,
          prompt: q.prompt,
          options: normalizedOptions,
          correct_option_index: safeIndex,
          correct_answer_text:
            q.type === "gap_fill"
              ? q.correct_answer_text
              : normalizedOptions[safeIndex] ?? q.correct_answer_text,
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

    // If user requested Full Mock (40), gracefully pad with structured Part 2 if needed
    let finalQuestions = verifiedQuestions;
    if (params.questionCount > verifiedQuestions.length) {
      const extra = generateFallbackTestContent({
        ...params,
        questionCount: params.questionCount - verifiedQuestions.length,
      });
      finalQuestions = [
        ...verifiedQuestions,
        ...extra.questions.map((q, idx) => ({
          ...q,
          id: verifiedQuestions.length + idx + 1,
        })),
      ];
      return {
        topic: validated.resolved_topic,
        passage_or_transcript: `${validated.passage_or_transcript}\n\n---\n\nPART 2\n\n${extra.passage_or_transcript}`,
        questions: finalQuestions,
        source: "gemini",
      };
    }

    return {
      topic: validated.resolved_topic,
      passage_or_transcript: validated.passage_or_transcript,
      questions: finalQuestions,
      source: "gemini",
    };
  } catch (error) {
    console.error("Gemini generation error, using fallback bank:", error);
    const fallback = generateFallbackTestContent(params);
    return { ...fallback, source: "fallback" };
  }
}
