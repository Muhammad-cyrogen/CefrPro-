"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Highlighter,
  Languages,
  ArrowLeft,
  Trophy,
  RotateCcw,
  Loader2,
  BookOpen,
  ListChecks,
  Sun,
  Moon,
  BookMarked,
  Plus,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import type { ExamLevel, ExamSkill, ExamType, TestQuestion } from "@/types";

interface ReviewQuestion extends TestQuestion {
  user_answer_raw: string;
  user_answer_label: string;
  is_correct: boolean;
}

interface ReviewResponse {
  test: {
    id: string;
    exam_type: ExamType;
    level: ExamLevel;
    skill: ExamSkill;
    topic: string;
    passage_or_transcript: string;
    audio_url: string | null;
  };
  result: {
    id: string;
    correct_answers: number;
    total_questions: number;
    accuracy: number;
    earned_points: number;
    estimated_grade: string;
    is_first_attempt: boolean;
    time_spent_seconds: number;
    created_at: string;
  };
  questions: ReviewQuestion[];
}

export default function ExamResultReviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const [data, setData] = useState<ReviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(
    null
  );
  const [showUzbekMap, setShowUzbekMap] = useState<Record<number, boolean>>({});
  const [mobileTab, setMobileTab] = useState<"passage" | "questions">(
    "questions"
  );
  const [fontSize, setFontSize] = useState(17);
  const [quickWord, setQuickWord] = useState("");
  const [quickTranslation, setQuickTranslation] = useState("");
  const [quickSavedMsg, setQuickSavedMsg] = useState<string | null>(null);

  async function handleQuickSaveWord(e: React.FormEvent) {
    e.preventDefault();
    if (!quickWord.trim() || !quickTranslation.trim()) return;
    setQuickSavedMsg(null);
    const res = await fetch("/api/vocabulary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        word: quickWord,
        translation_uz: quickTranslation,
        context_sentence: activeQuestion?.evidence_quote ?? "",
      }),
    });
    if (res.ok) {
      setQuickSavedMsg(`"${quickWord}" saved to My Vocabulary!`);
      setQuickWord("");
      setQuickTranslation("");
    }
  }

  const highlightRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch(`/api/tests/${encodeURIComponent(params.id)}/result`)
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return null;
        }
        const json = await res.json();
        if (!res.ok) {
          // Fallback for Vercel serverless demo mode when /submit and /result hit different lambdas
          const cached = sessionStorage.getItem(`cefrpro-review-${params.id}`);
          if (cached) {
            return JSON.parse(cached) as ReviewResponse;
          }
          throw new Error(json.error || "Failed to load review");
        }
        return json as ReviewResponse;
      })
      .then((json) => {
        if (!mounted || !json) return;
        setData(json);
        // Auto-select the first wrong question (or Q1 if 100%)
        const firstWrong = json.questions.find((q) => !q.is_correct);
        setSelectedQuestionId(firstWrong?.id ?? json.questions[0]?.id ?? null);
        setLoading(false);
      })
      .catch((err: Error) => {
        if (mounted) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [params.id, router]);

  // Smoothly scroll passage pane directly to the highlighted evidence quote whenever selected question changes
  useEffect(() => {
    if (!selectedQuestionId) return;
    const timer = window.setTimeout(() => {
      highlightRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [selectedQuestionId, mobileTab]);

  function handleSelectQuestion(qId: number, jumpToPassageOnMobile = false) {
    setSelectedQuestionId(qId);
    if (jumpToPassageOnMobile) {
      setMobileTab("passage");
    }
  }

  function renderPassageWithHighlight(
    passage: string,
    activeQuestion: ReviewQuestion | undefined
  ) {
    const paragraphs = passage.split(/\n\s*\n/);
    const quote = activeQuestion?.evidence_quote?.trim();
    let highlightedOnce = false;

    return paragraphs.map((paragraph, pIdx) => {
      if (activeQuestion && quote && !highlightedOnce) {
        const lowerPara = paragraph.toLowerCase();
        const lowerQuote = quote.toLowerCase();
        const matchIdx = lowerPara.indexOf(lowerQuote);

        if (matchIdx !== -1) {
          highlightedOnce = true;
          const before = paragraph.slice(0, matchIdx);
          const match = paragraph.slice(matchIdx, matchIdx + quote.length);
          const after = paragraph.slice(matchIdx + quote.length);

          return (
            <p key={pIdx}>
              {before}
              <mark
                ref={highlightRef}
                className="evidence-highlight-active inline"
              >
                <span className="mr-1.5 inline-flex items-center rounded bg-navy-950 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-highlight align-middle">
                  Q{activeQuestion.id} Evidence
                </span>
                {match}
              </mark>
              {after}
            </p>
          );
        }
      }

      return (
        <p
          key={pIdx}
          className={
            pIdx === 0 && paragraph.length < 110
              ? "text-xl font-extrabold tracking-tight text-navy-950 dark:text-white"
              : ""
          }
        >
          {paragraph}
        </p>
      );
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-200 dark:bg-navy-950">
        <div className="flex items-center gap-3 text-sm font-bold text-navy-600 dark:text-navy-400">
          <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
          Preparing your AI Smart Review...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-navy-200 dark:bg-navy-950 p-6 text-center">
        <p className="text-base font-bold text-brand-rose">
          {error || "Result not found."}
        </p>
        <Link
          href="/dashboard"
          className="rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-bold text-white"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const { test, result, questions } = data;
  const activeQuestion = questions.find((q) => q.id === selectedQuestionId);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-navy-200 dark:bg-navy-950 text-navy-950 dark:text-slate-100">
      {/* TOP SUMMARY BAR */}
      <header className="shrink-0 border-b border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-4 py-3 z-30">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-navy-400/50 dark:border-navy-800 hover:border-brand-blue transition-colors"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-brand-blue px-2 py-0.5 text-[11px] font-extrabold text-white">
                  {test.exam_type} {test.level}
                </span>
                <h1 className="text-sm sm:text-base font-extrabold text-navy-950 dark:text-slate-50">
                  Smart Review — {test.skill}
                </h1>
              </div>
              <p className="text-xs text-navy-600 dark:text-navy-400">
                Click any question on the right to jump straight to its AI
                evidence quote
              </p>
            </div>
          </div>

          {/* Score Metrics Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950 px-3 py-1.5 text-xs font-bold tabular-nums">
              Score:{" "}
              <span className="text-brand-blue dark:text-brand-teal font-extrabold">
                {result.correct_answers}/{result.total_questions}
              </span>
            </div>
            <div className="rounded-xl border border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950 px-3 py-1.5 text-xs font-bold tabular-nums">
              Accuracy:{" "}
              <span className="text-brand-emerald font-extrabold">
                {result.accuracy}%
              </span>
            </div>
            <div className="rounded-xl bg-brand-blue/15 dark:bg-brand-teal/20 px-3 py-1.5 text-xs font-extrabold text-brand-blue dark:text-brand-teal">
              {result.estimated_grade}
            </div>
            <div className="rounded-xl bg-brand-emerald/15 px-3 py-1.5 text-xs font-extrabold tabular-nums text-brand-emerald flex items-center gap-1">
              <Trophy className="h-3.5 w-3.5" />+{result.earned_points} pts
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-navy-400/50 dark:border-navy-800"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-brand-amber" />
              ) : (
                <Moon className="h-4 w-4 text-navy-900" />
              )}
            </button>

            <Link
              href={`/exam/${test.id}`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-navy-400/60 dark:border-navy-800 px-3 py-1.5 text-xs font-bold hover:border-brand-blue transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake
            </Link>
          </div>
        </div>
      </header>

      {/* MOBILE TABS */}
      <div className="flex lg:hidden shrink-0 border-b border-navy-400/40 dark:border-navy-800 bg-white dark:bg-navy-900">
        <button
          type="button"
          onClick={() => setMobileTab("passage")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold border-b-2 ${
            mobileTab === "passage"
              ? "border-brand-blue text-brand-blue dark:border-brand-teal dark:text-brand-teal"
              : "border-transparent text-navy-600 dark:text-navy-400"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Passage & Evidence
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("questions")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold border-b-2 ${
            mobileTab === "questions"
              ? "border-brand-blue text-brand-blue dark:border-brand-teal dark:text-brand-teal"
              : "border-transparent text-navy-600 dark:text-navy-400"
          }`}
        >
          <ListChecks className="h-4 w-4" />
          Questions ({result.correct_answers}/{result.total_questions})
        </button>
      </div>

      {/* 50/50 SPLIT-SCREEN REVIEW */}
      <div className="flex-1 min-h-0 grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-navy-400/40 dark:divide-navy-800 overflow-hidden">
        {/* LEFT PANE: PASSAGE WITH AI EVIDENCE HIGHLIGHT */}
        <section
          className={`overflow-y-auto bg-white dark:bg-navy-900 p-5 sm:p-8 ${
            mobileTab === "passage" ? "block" : "hidden lg:block"
          }`}
        >
          <article className="mx-auto max-w-2xl space-y-5 pb-12">
            <div className="flex items-center justify-between border-b border-navy-400/30 dark:border-navy-800 pb-3">
              <div className="flex items-center gap-2">
                <Highlighter className="h-4 w-4 text-brand-amber" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-navy-950 dark:text-slate-100">
                  {test.skill === "Listening"
                    ? "Audio Transcript (Unlocked)"
                    : "Reading Passage"}
                </span>
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-navy-400/40 dark:border-navy-800 px-1.5 py-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                  className="px-1.5 hover:text-brand-blue"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.min(24, s + 1))}
                  className="px-1.5 hover:text-brand-blue"
                >
                  A+
                </button>
              </div>
            </div>

            <div
              style={{ fontSize: `${fontSize}px`, lineHeight: 1.75 }}
              className="space-y-5 text-navy-950 dark:text-slate-100"
              onMouseUp={() => {
                const sel = window.getSelection()?.toString().trim() ?? "";
                if (sel && sel.length >= 2 && sel.length <= 40 && !sel.includes("\n")) {
                  setQuickWord(sel);
                  setQuickSavedMsg(null);
                }
              }}
            >
              {renderPassageWithHighlight(
                test.passage_or_transcript,
                activeQuestion
              )}
            </div>

            {/* Quick Save Word to Vocabulary */}
            <form
              onSubmit={handleQuickSaveWord}
              className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-teal flex items-center gap-1.5">
                  <BookMarked className="h-3.5 w-3.5" />
                  Highlight any word above & save to Vocabulary
                </span>
                {quickSavedMsg && (
                  <span className="text-[11px] font-bold text-brand-emerald">
                    {quickSavedMsg}
                  </span>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={quickWord}
                  onChange={(e) => setQuickWord(e.target.value)}
                  placeholder="Word (select from text)"
                  className="sm:col-span-4 rounded-lg border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs font-bold"
                />
                <input
                  type="text"
                  value={quickTranslation}
                  onChange={(e) => setQuickTranslation(e.target.value)}
                  placeholder="O‘zbekcha tarjimasi"
                  className="sm:col-span-5 rounded-lg border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={!quickWord.trim() || !quickTranslation.trim()}
                  className="sm:col-span-3 inline-flex items-center justify-center gap-1 rounded-lg bg-brand-teal px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save Word
                </button>
              </div>
            </form>
          </article>
        </section>

        {/* RIGHT PANE: INTERACTIVE QUESTION EXPLANATIONS */}
        <section
          className={`overflow-y-auto bg-navy-200/50 dark:bg-navy-950 p-4 sm:p-6 space-y-4 pb-16 ${
            mobileTab === "questions" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mx-auto max-w-2xl space-y-4">
            {questions.map((q) => {
              const isSelected = selectedQuestionId === q.id;
              const showUz = Boolean(showUzbekMap[q.id]);

              return (
                <div
                  key={q.id}
                  onClick={() => handleSelectQuestion(q.id, false)}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all bg-white dark:bg-navy-900 ${
                    isSelected
                      ? "border-brand-amber ring-2 ring-brand-amber/30 shadow-panel"
                      : "border-navy-400/50 dark:border-navy-800 hover:border-brand-blue/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums text-white ${
                          q.is_correct ? "bg-brand-emerald" : "bg-brand-rose"
                        }`}
                      >
                        {q.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          q.is_correct
                            ? "bg-brand-emerald/15 text-brand-emerald"
                            : "bg-brand-rose/15 text-brand-rose"
                        }`}
                      >
                        {q.is_correct ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {q.is_correct ? "Correct" : "Incorrect"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectQuestion(q.id, true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-highlight px-2.5 py-1 text-[11px] font-extrabold text-navy-950 hover:opacity-90"
                    >
                      <Highlighter className="h-3 w-3" />
                      Locate Quote
                    </button>
                  </div>

                  <p className="text-sm font-bold text-navy-950 dark:text-slate-100 mb-3">
                    {q.prompt}
                  </p>

                  {/* User Answer vs Correct Answer */}
                  <div className="grid gap-2 sm:grid-cols-2 mb-3 text-xs">
                    <div
                      className={`rounded-xl border p-2.5 ${
                        q.is_correct
                          ? "border-brand-emerald/40 bg-brand-emerald/10"
                          : "border-brand-rose/40 bg-brand-rose/10"
                      }`}
                    >
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                        Your Answer
                      </span>
                      <span
                        className={`font-bold ${
                          q.is_correct ? "text-brand-emerald" : "text-brand-rose"
                        }`}
                      >
                        {q.user_answer_label}
                      </span>
                    </div>

                    <div className="rounded-xl border border-brand-emerald/40 bg-brand-emerald/10 p-2.5">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                        Correct Answer
                      </span>
                      <span className="font-bold text-brand-emerald">
                        {q.correct_answer_text}
                      </span>
                    </div>
                  </div>

                  {/* Evidence Quote Box */}
                  <div className="rounded-xl border border-brand-amber/40 bg-brand-highlight/30 dark:bg-navy-950 p-3 mb-3">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-navy-950 dark:text-brand-highlight mb-1">
                      AI Verified Evidence Quote
                    </span>
                    <p className="text-xs italic leading-relaxed text-navy-950 dark:text-navy-200">
                      &ldquo;{q.evidence_quote}&rdquo;
                    </p>
                  </div>

                  {/* Explanation + Uzbek Translate Toggle */}
                  <div className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950/70 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                        {showUz ? "O‘zbekcha Tushuntirish" : "Why This Answer?"}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowUzbekMap((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }));
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-brand-blue/40 dark:border-brand-teal/50 bg-white dark:bg-navy-900 px-2.5 py-1 text-[11px] font-bold text-brand-blue dark:text-brand-teal hover:bg-brand-blue hover:text-white dark:hover:bg-brand-teal dark:hover:text-white transition-colors"
                      >
                        <Languages className="h-3.5 w-3.5" />
                        {showUz
                          ? "Show English"
                          : "Translate Explanation to Uzbek"}
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-navy-950 dark:text-slate-200">
                      {showUz ? q.explanation_uz : q.explanation_en}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
