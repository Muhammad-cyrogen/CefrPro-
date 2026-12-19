import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type {
  ExamType,
  SpeakingEvaluation,
  SpeakingPartType,
} from "@/types";
import { isGeminiConfigured } from "./gemini";

const SpeakingEvalSchema = z.object({
  overall_score: z.string().min(2),
  numeric_band: z.number().min(1).max(9),
  transcript_cleaned: z.string().min(1),
  criteria: z.object({
    fluency_coherence: z.object({
      score: z.number().min(1).max(9),
      feedback: z.string().min(5),
    }),
    pronunciation: z.object({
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
  model_c1_answer: z.string().min(30),
});

function buildSpeakingFallback(params: {
  examType: ExamType;
  transcript: string;
  durationSeconds: number;
}): SpeakingEvaluation {
  const words = params.transcript.trim().split(/\s+/).filter(Boolean).length;
  const band = words >= 110 ? 6.5 : words >= 55 ? 6.0 : 5.0;
  const overall =
    params.examType === "IELTS"
      ? `IELTS Band ${band.toFixed(1)}`
      : band >= 6.5
      ? "CEFR B2"
      : "CEFR B1+";

  return {
    overall_score: overall,
    numeric_band: band,
    transcript_cleaned:
      params.transcript.trim() ||
      "(Audio recorded — configure GEMINI_API_KEY for full multimodal audio transcription.)",
    criteria: {
      fluency_coherence: {
        score: band,
        feedback: `You spoke for ${params.durationSeconds}s (${words} words captured). Keep extending each point with a concrete reason and example.`,
      },
      pronunciation: {
        score: band,
        feedback:
          "Focus on clear word stress in multi-syllable academic words and natural sentence intonation.",
      },
      lexical_resource: {
        score: band,
        feedback:
          "Introduce more idiomatic expressions and topic-specific collocations to push toward Band 7.5+.",
      },
      grammatical_range: {
        score: band,
        feedback:
          "Mix past narratives with present perfect and conditional clauses for stronger grammatical range.",
      },
    },
    strengths: [
      "Clear attempt to answer the speaking prompt directly.",
      "Good pacing for exam simulation practice.",
    ],
    improvements_en: [
      "Use natural discourse markers (To be honest, What really stood out was..., Looking back...).",
      "Extend Part 2 answers to cover all bullet points for the full 2 minutes.",
    ],
    improvements_uz: [
      "Tabiiy bog‘lovchi iboralardan (To be honest, Looking back, On top of that) ko‘proq foydalaning.",
      "Har bir fikringizni aniq hayotiy misol bilan kengaytirib, 1.5–2 daqiqa uzluksiz gapirishga harakat qiling.",
    ],
    model_c1_answer:
      "Connect GEMINI_API_KEY to receive a personalized Band 8.0 / CEFR C1 spoken model answer tailored directly to your recording.",
  };
}

export async function gradeSpeakingWithAI(params: {
  examType: ExamType;
  part: SpeakingPartType;
  promptText: string;
  transcriptText: string;
  durationSeconds: number;
  audioBase64?: string;
  audioMimeType?: string;
}): Promise<{ evaluation: SpeakingEvaluation; source: "gemini" | "fallback" }> {
  if (!isGeminiConfigured()) {
    return {
      evaluation: buildSpeakingFallback({
        examType: params.examType,
        transcript: params.transcriptText,
        durationSeconds: params.durationSeconds,
      }),
      source: "fallback",
    };
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  const instruction = `You are a certified senior IELTS & CEFR Multilevel Speaking Examiner.
Evaluate the student's spoken response strictly and fairly.

Exam Type: ${params.examType} (${params.part})
Duration: ${params.durationSeconds} seconds
Prompt:
"""
${params.promptText}
"""
${
  params.transcriptText.trim()
    ? `Client Speech Transcript (reference):\n"""\n${params.transcriptText.trim()}\n"""`
    : "An audio recording is attached. Transcribe it faithfully first into transcript_cleaned."
}

RULES:
1. Score all 4 official Speaking criteria on the 1.0–9.0 scale (in 0.5 steps):
   - fluency_coherence
   - pronunciation
   - lexical_resource
   - grammatical_range
2. Set "numeric_band" (1.0–9.0 in 0.5 steps) and "overall_score" (e.g. "IELTS Band 7.0" or "CEFR B2 (60/75)").
3. Provide 2–3 "strengths", 3 actionable "improvements_en", AND 3 natural Uzbek Latin "improvements_uz".
4. Write a natural, spoken "model_c1_answer" (Band 8.0 / C1 level) answering the same prompt.

Return ONLY valid JSON:
{
  "overall_score": "string",
  "numeric_band": 6.5,
  "transcript_cleaned": "string",
  "criteria": {
    "fluency_coherence": { "score": 6.5, "feedback": "string" },
    "pronunciation": { "score": 6.5, "feedback": "string" },
    "lexical_resource": { "score": 6.5, "feedback": "string" },
    "grammatical_range": { "score": 6.0, "feedback": "string" }
  },
  "strengths": ["string"],
  "improvements_en": ["string"],
  "improvements_uz": ["string"],
  "model_c1_answer": "string"
}`;

  try {
    const contents: Array<
      string | { inlineData: { data: string; mimeType: string } }
    > = [instruction];

    if (params.audioBase64 && params.audioBase64.length > 100) {
      contents.push({
        inlineData: {
          data: params.audioBase64,
          mimeType: params.audioMimeType || "audio/webm",
        },
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
        temperature: 0.35,
      },
    });

    const rawText = response.text;
    if (!rawText) throw new Error("Empty Gemini speaking response");
    const validated = SpeakingEvalSchema.parse(JSON.parse(rawText));
    return { evaluation: validated, source: "gemini" };
  } catch (error) {
    console.error("Gemini speaking grading error:", error);
    return {
      evaluation: buildSpeakingFallback({
        examType: params.examType,
        transcript: params.transcriptText,
        durationSeconds: params.durationSeconds,
      }),
      source: "fallback",
    };
  }
}
