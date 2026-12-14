import type { ExamLevel, ExamType, TestQuestion } from "@/types";

export const LEVEL_MULTIPLIERS: Record<ExamLevel, number> = {
  A2: 1.0,
  B1: 1.5,
  B2: 2.0,
  C1: 3.0,
  Academic: 3.0,
  General: 3.0,
};

export const DAILY_AI_LIMIT = 3;

export function getLevelMultiplier(level: ExamLevel): number {
  return LEVEL_MULTIPLIERS[level] ?? 1.0;
}

export function getExamDurationSeconds(
  examType: ExamType,
  questionCount: number
): number {
  if (questionCount >= 35) return examType === "IELTS" ? 60 * 60 : 50 * 60;
  if (questionCount >= 20) return 30 * 60;
  return 15 * 60;
}

export function normalizeAnswer(value: string | undefined | null): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"`]/g, "")
    .replace(/\s+/g, " ");
}

export function isQuestionAnswerCorrect(
  question: TestQuestion,
  userAnswer: string | undefined
): boolean {
  if (!userAnswer || !userAnswer.trim()) return false;

  if (question.type === "gap_fill") {
    const normalizedUser = normalizeAnswer(userAnswer);
    const candidates = [
      question.correct_answer_text,
      ...(question.accepted_answers ?? []),
    ].map(normalizeAnswer);
    return candidates.includes(normalizedUser);
  }

  // For mcq and tfng, userAnswer can be stringified option index or exact option text
  const numericIdx = Number(userAnswer);
  if (!Number.isNaN(numericIdx) && userAnswer.trim() !== "") {
    return numericIdx === question.correct_option_index;
  }

  const canonicalOption = question.options[question.correct_option_index] ?? question.correct_answer_text;
  return normalizeAnswer(userAnswer) === normalizeAnswer(canonicalOption);
}

export function estimateGrade(
  examType: ExamType,
  level: ExamLevel,
  accuracyPercent: number
): string {
  if (examType === "IELTS") {
    if (accuracyPercent >= 92) return "IELTS Band 8.5";
    if (accuracyPercent >= 85) return "IELTS Band 8.0";
    if (accuracyPercent >= 78) return "IELTS Band 7.5";
    if (accuracyPercent >= 70) return "IELTS Band 7.0";
    if (accuracyPercent >= 62) return "IELTS Band 6.5";
    if (accuracyPercent >= 54) return "IELTS Band 6.0";
    if (accuracyPercent >= 45) return "IELTS Band 5.5";
    if (accuracyPercent >= 35) return "IELTS Band 5.0";
    return "IELTS Band 4.5";
  }

  // CEFR Multilevel 0-75 scaled score
  const scaled = Math.round((accuracyPercent / 100) * 75);
  if (scaled >= 65) return `CEFR C1 (${scaled}/75)`;
  if (scaled >= 51) return `CEFR B2 (${scaled}/75)`;
  if (scaled >= 38) return `CEFR B1 (${scaled}/75)`;
  if (scaled >= 24) return `CEFR A2 (${scaled}/75)`;
  return `CEFR A1 (${scaled}/75)`;
}

export function estimateUserOverallLevel(
  weightedScore: number,
  averageAccuracy: number
): string {
  if (weightedScore === 0) return "CEFR B1 (Ready)";
  if (averageAccuracy >= 82 && weightedScore >= 40) return "CEFR C1 / IELTS 7.5";
  if (averageAccuracy >= 70 && weightedScore >= 20) return "CEFR B2 / IELTS 6.5";
  if (averageAccuracy >= 55) return "CEFR B1 / IELTS 5.5";
  return "CEFR A2 / IELTS 4.5";
}

export function calculateEarnedPoints(
  correctAnswers: number,
  totalQuestions: number,
  level: ExamLevel,
  isFirstAttempt: boolean
): number {
  if (!isFirstAttempt || totalQuestions === 0) return 0;
  const accuracy = (correctAnswers / totalQuestions) * 100;
  // Anti-farm threshold: random guessing under 30% does not earn leaderboard points
  if (accuracy < 30) return 0;
  return Number((correctAnswers * getLevelMultiplier(level)).toFixed(1));
}
