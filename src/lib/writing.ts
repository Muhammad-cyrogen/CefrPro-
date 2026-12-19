import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { ExamType, WritingEvaluation, WritingTaskType } from "@/types";
import { isGeminiConfigured } from "./gemini";

const WritingEvalSchema = z.object({
  overall_score: z.string().min(2),
  numeric_band: z.number().min(1).max(9),
  criteria: z.object({
    task_response: z.object({
      score: z.number().min(1).max(9),
      feedback: z.string().min(5),
    }),
    coherence_cohesion: z.object({
      score: z.number().min(1).max(9),
      feedback: z.string().min(5),
    }),
    lexical_resource: z.object({
      score: z.number().min(1).max(9),
      feedback: z.string().min(5),
    }),
    grammatical_range: z.object({
      score: z.number().min(1).max(9),
      feedback: z.string().min(5),
    }),
  }),
  strengths: z.array(z.string()).min(1),
  improvements_en: z.array(z.string()).min(1),
  improvements_uz: z.array(z.string()).min(1),
  corrections: z
    .array(
      z.object({
        original: z.string(),
        corrected: z.string(),
        reason_en: z.string(),
        reason_uz: z.string(),
      })
    )
    .default([]),
  improved_c1_version: z.string().min(40),
});

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function buildFallbackEvaluation(params: {
  examType: ExamType;
  taskType: WritingTaskType;
  essayText: string;
}): WritingEvaluation {
  const words = countWords(params.essayText);
  const minTarget =
    params.taskType === "ielts_task1" || params.taskType === "cefr_letter"
      ? 150
      : 250;
  const paragraphs = params.essayText
    .split(/\n\s*\n/)
    .filter((p) => p.trim().length > 0).length;

  const baseBand =
    words >= minTarget && paragraphs >= 3
      ? 6.5
      : words >= Math.round(minTarget * 0.7)
      ? 5.5
      : 4.5;

  const overallLabel =
    params.examType === "IELTS"
      ? `IELTS Band ${baseBand.toFixed(1)}`
      : baseBand >= 6.5
      ? "CEFR B2"
      : baseBand >= 5.5
      ? "CEFR B1+"
      : "CEFR B1";

  return {
    overall_score: overallLabel,
    numeric_band: baseBand,
    criteria: {
      task_response: {
        score: baseBand,
        feedback:
          words < minTarget
            ? `Your response has ${words} words, which is below the recommended ${minTarget}-word minimum.`
            : `You addressed the task with ${words} words. Develop each argument with a concrete example to reach Band 7.5+.`,
      },
      coherence_cohesion: {
        score: paragraphs >= 3 ? baseBand : Math.max(4.5, baseBand - 0.5),
        feedback:
          paragraphs >= 3
            ? "Clear paragraphing helps the reader follow your progression of ideas."
            : "Break your response into 4 clear paragraphs: Introduction, 2 Body paragraphs, and Conclusion.",
      },
      lexical_resource: {
        score: baseBand,
        feedback:
          "Use more precise academic collocations (e.g., 'mitigate negative impacts', 'foster long-term growth') instead of repeating basic words.",
      },
      grammatical_range: {
        score: baseBand,
        feedback:
          "Combine simple sentences with complex clauses, conditionals, and passive structures for a higher grammatical range score.",
      },
    },
    strengths: [
      `Clear attempt at the prompt (${words} words written).`,
      paragraphs >= 3
        ? "Logical multi-paragraph layout."
        : "Direct and understandable main message.",
    ],
    improvements_en: [
      `Aim for at least ${minTarget + 20} words with specific real-world examples.`,
      "Use cohesive linkers naturally (Nevertheless, Consequently, In contrast) without overusing 'Firstly/Secondly'.",
    ],
    improvements_uz: [
      `Kamida ${minTarget + 20} so‘z yozing va har bir fikringizni aniq hayotiy misol bilan asoslang.`,
      "Bog‘lovchi so‘zlardan (Nevertheless, Consequently, In contrast) tabiiy foydalaning va oddiy so‘zlarni akademik sinonimlar bilan almashtiring.",
    ],
    corrections: [],
    improved_c1_version:
      "Connect GEMINI_API_KEY to receive a full sentence-by-sentence C1 / Band 8.0+ rewritten model essay tailored directly to your submission.",
  };
}

export async function gradeWritingWithAI(params: {
  examType: ExamType;
  taskType: WritingTaskType;
  promptText: string;
  essayText: string;
}): Promise<{ evaluation: WritingEvaluation; source: "gemini" | "fallback" }> {
  if (!isGeminiConfigured()) {
    return {
      evaluation: buildFallbackEvaluation(params),
      source: "fallback",
    };
  }

  const words = countWords(params.essayText);
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  const taskLabel =
    params.taskType === "ielts_task1"
      ? "IELTS Academic Task 1 (minimum 150 words)"
      : params.taskType === "ielts_task2"
      ? "IELTS Task 2 Essay (minimum 250 words)"
      : params.taskType === "cefr_letter"
      ? "CEFR Multilevel Part 1 Letter (minimum 150 words)"
      : "CEFR Multilevel Part 2 Essay (minimum 250 words)";

  const prompt = `You are a certified senior IELTS & CEFR Multilevel Writing Examiner.
Evaluate the student's response strictly and realistically according to official rubrics.

Exam Format: ${taskLabel}
Word Count: ${words}
Prompt:
"""
${params.promptText}
"""

Student's Essay:
"""
${params.essayText}
"""

RULES:
1. Score all 4 criteria on the 1.0–9.0 band scale (in 0.5 steps, e.g., 6.0, 6.5, 7.0).
2. Set "numeric_band" to the realistic overall band (1.0–9.0 in 0.5 steps) and "overall_score" to e.g. "IELTS Band 6.5" (for IELTS) or "CEFR B2 (58/75)" (for CEFR).
3. Extract 3 to 6 concrete sentence-level "corrections" directly from the student's text (original -> corrected -> concise reason_en & natural Uzbek Latin reason_uz).
4. Provide 2–3 concise "strengths", 3 actionable "improvements_en", AND 3 natural Uzbek Latin "improvements_uz".
5. Write an "improved_c1_version": rewrite the student's ideas into a polished Band 8.0 / CEFR C1 model response.

Return ONLY valid JSON matching this schema:
{
  "overall_score": "string",
  "numeric_band": 6.5,
  "criteria": {
    "task_response": { "score": 6.5, "feedback": "string" },
    "coherence_cohesion": { "score": 6.5, "feedback": "string" },
    "lexical_resource": { "score": 6.0, "feedback": "string" },
    "grammatical_range": { "score": 6.0, "feedback": "string" }
  },
  "strengths": ["string"],
  "improvements_en": ["string"],
  "improvements_uz": ["string"],
  "corrections": [
    {
      "original": "string",
      "corrected": "string",
      "reason_en": "string",
      "reason_uz": "string"
    }
  ],
  "improved_c1_version": "string"
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const rawText = response.text;
    if (!rawText) throw new Error("Empty Gemini writing response");
    const validated = WritingEvalSchema.parse(JSON.parse(rawText));
    return { evaluation: validated, source: "gemini" };
  } catch (error) {
    console.error("Gemini writing grading error:", error);
    return {
      evaluation: buildFallbackEvaluation(params),
      source: "fallback",
    };
  }
}
