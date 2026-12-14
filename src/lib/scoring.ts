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

  if (question.type === "multi_select") {
    const userIndices = userAnswer
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n))
      .sort((a, b) => a - b);
    const expectedIndices = (
      question.correct_option_indices &&
      question.correct_option_indices.length > 0
        ? question.correct_option_indices
        : [question.correct_option_index]
    )
      .slice()
      .sort((a, b) => a - b);
    if (userIndices.length !== expectedIndices.length) return false;
    return userIndices.every((val, idx) => val === expectedIndices[idx]);
  }

  // For mcq, tfng, and matching, userAnswer can be stringified option index or exact option text
  const numericIdx = Number(userAnswer);
  if (!Number.isNaN(numericIdx) && userAnswer.trim() !== "") {
    return numericIdx === question.correct_option_index;
  }

  const canonicalOption =
    question.options[question.correct_option_index] ??
    question.correct_answer_text;
  return normalizeAnswer(userAnswer) === normalizeAnswer(canonicalOption);
}

/**
 * Level-aware, honest exam grade estimation.
 * Prevents inflated grades (e.g., scoring 90% on an A2 test will never award C1)
 * and clearly labels short drills (<30 questions) as estimates.
 */
export function estimateGrade(
  examType: ExamType,
  level: ExamLevel,
  accuracyPercent: number,
  questionCount = 10
): string {
  const shortSuffix = questionCount < 30 ? ` (${questionCount}Q est.)` : "";

  if (examType === "IELTS") {
    let band = "4.5";
    if (accuracyPercent >= 92) band = "8.5";
    else if (accuracyPercent >= 85) band = "8.0";
    else if (accuracyPercent >= 78) band = "7.5";
    else if (accuracyPercent >= 70) band = "7.0";
    else if (accuracyPercent >= 62) band = "6.5";
    else if (accuracyPercent >= 54) band = "6.0";
    else if (accuracyPercent >= 45) band = "5.5";
    else if (accuracyPercent >= 35) band = "5.0";
    return `IELTS Band ${band}${shortSuffix}`;
  }

  // CEFR Multilevel — capped realistically by the tested exam level
  if (level === "A2") {
    if (accuracyPercent >= 85) return `CEFR A2+ (Ready for B1)${shortSuffix}`;
    if (accuracyPercent >= 65) return `CEFR A2 (Solid)${shortSuffix}`;
    if (accuracyPercent >= 45) return `CEFR A2 (Developing)${shortSuffix}`;
    return `CEFR A1+${shortSuffix}`;
  }

  if (level === "B1") {
    if (accuracyPercent >= 85) return `CEFR B1+ (Ready for B2)${shortSuffix}`;
    if (accuracyPercent >= 65) return `CEFR B1 (Solid)${shortSuffix}`;
    if (accuracyPercent >= 45) return `CEFR A2+${shortSuffix}`;
    return `CEFR A2${shortSuffix}`;
  }

  if (level === "B2") {
    const scaled = Math.round((accuracyPercent / 100) * 64);
    if (accuracyPercent >= 85)
      return `CEFR B2+ (${scaled}/75 • Ready for C1)${shortSuffix}`;
    if (accuracyPercent >= 65) return `CEFR B2 (${scaled}/75)${shortSuffix}`;
    if (accuracyPercent >= 45) return `CEFR B1+ (${scaled}/75)${shortSuffix}`;
    return `CEFR B1 (${scaled}/75)${shortSuffix}`;
  }

  // C1 / full multilevel range (0-75)
  const scaled = Math.round((accuracyPercent / 100) * 75);
  if (scaled >= 65) return `CEFR C1 (${scaled}/75)${shortSuffix}`;
  if (scaled >= 51) return `CEFR B2 (${scaled}/75)${shortSuffix}`;
  if (scaled >= 38) return `CEFR B1 (${scaled}/75)${shortSuffix}`;
  if (scaled >= 24) return `CEFR A2 (${scaled}/75)${shortSuffix}`;
  return `CEFR A1 (${scaled}/75)${shortSuffix}`;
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
  isFirstAttempt: boolean,
  isTimedOut = false
): number {
  if (!isFirstAttempt || isTimedOut || totalQuestions === 0) return 0;
  const accuracy = (correctAnswers / totalQuestions) * 100;
  // Anti-farm threshold: random guessing under 30% does not earn leaderboard points
  if (accuracy < 30) return 0;
  return Number((correctAnswers * getLevelMultiplier(level)).toFixed(1));
}
