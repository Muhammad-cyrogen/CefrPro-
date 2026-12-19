import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateEarnedPoints,
  estimateGrade,
  isQuestionAnswerCorrect,
} from "../src/lib/scoring.ts";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "../src/lib/crypto-utils.ts";
import { checkRateLimit } from "../src/lib/rate-limit.ts";
import {
  PLACEMENT_QUESTIONS,
  evaluatePlacementSubmission,
} from "../src/lib/placement-bank.ts";

test("estimateGrade caps CEFR A2 realistically and never awards C1", () => {
  const grade = estimateGrade("CEFR", "A2", 95, 10);
  assert.match(grade, /CEFR A2\+/);
  assert.doesNotMatch(grade, /CEFR C1/);
  assert.match(grade, /10Q est\./);
});

test("estimateGrade omits short suffix on 40-question Full Mock", () => {
  const grade = estimateGrade("IELTS", "Academic", 80, 40);
  assert.equal(grade, "IELTS Band 7.5");
});

test("calculateEarnedPoints applies level multipliers and blocks farming/timeouts", () => {
  assert.equal(calculateEarnedPoints(8, 10, "A2", true, false), 8);
  assert.equal(calculateEarnedPoints(8, 10, "B1", true, false), 12);
  assert.equal(calculateEarnedPoints(8, 10, "B2", true, false), 16);
  assert.equal(calculateEarnedPoints(8, 10, "Academic", true, false), 24);
  // Anti-farm: <30% gets 0
  assert.equal(calculateEarnedPoints(2, 10, "C1", true, false), 0);
  // Retake gets 0
  assert.equal(calculateEarnedPoints(10, 10, "C1", false, false), 0);
  // Server timeout gets 0
  assert.equal(calculateEarnedPoints(10, 10, "C1", true, true), 0);
});

test("isQuestionAnswerCorrect validates mcq, gap_fill, and multi_select", () => {
  assert.equal(
    isQuestionAnswerCorrect(
      {
        id: 1,
        type: "gap_fill",
        prompt: "p",
        options: [],
        correct_option_index: 0,
        correct_answer_text: "quantization",
        accepted_answers: ["Quantization"],
        evidence_quote: "q",
        explanation_en: "e",
        explanation_uz: "u",
      },
      "  QUANTIZATION! "
    ),
    true
  );

  assert.equal(
    isQuestionAnswerCorrect(
      {
        id: 2,
        type: "multi_select",
        prompt: "Choose TWO",
        options: ["A", "B", "C", "D"],
        correct_option_index: 0,
        correct_option_indices: [1, 3],
        correct_answer_text: "B & D",
        evidence_quote: "q",
        explanation_en: "e",
        explanation_uz: "u",
      },
      "3,1"
    ),
    true
  );
});

test("password hashing and HMAC session tokens verify cleanly", () => {
  const hash = hashPassword("StrongPass123!");
  assert.equal(verifyPassword("StrongPass123!", hash), true);
  assert.equal(verifyPassword("WrongPass", hash), false);

  const token = signSessionToken("user-123", "student", {
    username: "aziza",
    first_name: "Aziza",
  });
  const payload = verifySessionToken(token);
  assert.ok(payload);
  assert.equal(payload.userId, "user-123");
  assert.equal(payload.username, "aziza");
  assert.equal(verifySessionToken(`${token}tampered`), null);
});

test("checkRateLimit enforces window limit", () => {
  const key = `test-rl-${Date.now()}`;
  assert.equal(checkRateLimit({ key, limit: 2, windowMs: 60000 }).allowed, true);
  assert.equal(checkRateLimit({ key, limit: 2, windowMs: 60000 }).allowed, true);
  assert.equal(checkRateLimit({ key, limit: 2, windowMs: 60000 }).allowed, false);
});

test("placement test evaluation accurately classifies A2, B2, and C1", () => {
  assert.equal(PLACEMENT_QUESTIONS.length, 20);

  // All wrong -> A2
  const emptyRes = evaluatePlacementSubmission({});
  assert.equal(emptyRes.cefrLevel, "A2");
  assert.equal(emptyRes.correctCount, 0);

  // All correct -> C1
  const perfectAnswers = Object.fromEntries(
    PLACEMENT_QUESTIONS.map((q) => [String(q.id), q.correct_option_index])
  );
  const perfectRes = evaluatePlacementSubmission(perfectAnswers);
  assert.equal(perfectRes.cefrLevel, "C1");
  assert.equal(perfectRes.correctCount, 20);
  assert.equal(perfectRes.weightedPercent, 100);
});
