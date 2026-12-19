"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PenTool,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Languages,
  Award,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  History,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import {
  WRITING_PROMPTS_2020_2026,
  type WritingPromptItem,
} from "@/lib/exam-archive";
import type {
  ExamType,
  PublicUser,
  WritingSubmissionRecord,
  WritingTaskType,
} from "@/types";

const TASK_FILTER_PILLS: Array<{
  value: "all" | WritingTaskType;
  label: string;
}> = [
  { value: "all", label: "All Prompts (2020–2026)" },
  { value: "ielts_task2", label: "IELTS Task 2" },
  { value: "ielts_task1", label: "IELTS Task 1" },
  { value: "cefr_essay", label: "CEFR Essay" },
  { value: "cefr_letter", label: "CEFR Letter" },
];

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function WritingPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);

  const [taskFilter, setTaskFilter] = useState<"all" | WritingTaskType>("all");
  const [selectedPrompt, setSelectedPrompt] = useState<WritingPromptItem>(
    WRITING_PROMPTS_2020_2026[0]
  );
  const [customMode, setCustomMode] = useState(false);
  const [customTitle, setCustomTitle] = useState("Custom Essay Practice");
  const [customPromptText, setCustomPromptText] = useState("");
  const [customExamType, setCustomExamType] = useState<ExamType>("IELTS");
  const [customTaskType, setCustomTaskType] =
    useState<WritingTaskType>("ielts_task2");

  const [essayText, setEssayText] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(40 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [grading, setGrading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeSubmission, setActiveSubmission] =
    useState<WritingSubmissionRecord | null>(null);
  const [history, setHistory] = useState<WritingSubmissionRecord[]>([]);
  const [showUzbek, setShowUzbek] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/writing").then((r) =>
        r.ok ? r.json() : { submissions: [] }
      ),
    ])
      .then(([meJson, wJson]) => {
        if (!mounted) return;
        if (!meJson.user) {
          router.replace("/login");
          return;
        }
        setUser(meJson.user);
        setHistory(wJson.submissions ?? []);
        setLoadingPage(false);
      })
      .catch(() => {
        if (mounted) router.replace("/login");
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning, secondsLeft]);

  const wordCount = essayText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const activeMinWords = customMode
    ? customTaskType === "ielts_task1" || customTaskType === "cefr_letter"
      ? 150
      : 250
    : selectedPrompt.min_words;

  function choosePrompt(item: WritingPromptItem) {
    setCustomMode(false);
    setSelectedPrompt(item);
    setSecondsLeft(item.recommended_minutes * 60);
    setTimerRunning(false);
  }

  async function handleGrade(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (wordCount < 20) {
      setError("Please write at least 20 words before requesting AI grading.");
      return;
    }

    const promptTitle = customMode ? customTitle : selectedPrompt.title;
    const promptText = customMode ? customPromptText : selectedPrompt.prompt;
    const examType = customMode ? customExamType : selectedPrompt.exam_type;
    const taskType = customMode ? customTaskType : selectedPrompt.task_type;

    if (promptText.trim().length < 15) {
      setError("Please enter a complete writing prompt (at least 15 chars).");
      return;
    }

    setGrading(true);
    setTimerRunning(false);
    try {
      const res = await fetch("/api/writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exam_type: examType,
          task_type: taskType,
          prompt_title: promptTitle,
          prompt_text: promptText,
          essay_text: essayText,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to grade essay.");
        setGrading(false);
        return;
      }
      setActiveSubmission(json.submission);
      setHistory((prev) => [json.submission, ...prev]);
    } catch {
      setError("Network error while grading essay.");
    } finally {
      setGrading(false);
    }
  }

  const filteredPrompts =
    taskFilter === "all"
      ? WRITING_PROMPTS_2020_2026
      : WRITING_PROMPTS_2020_2026.filter((p) => p.task_type === taskFilter);

  if (loadingPage) {
    return (
      <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold text-navy-600 dark:text-navy-400">
          <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
          Loading AI Writing Studio...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal/15 px-3 py-1 text-xs font-extrabold text-brand-teal mb-2">
              <PenTool className="h-3.5 w-3.5" />
              AI Writing Examiner • 2020–2026 Prompts
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-slate-50">
              AI Writing Grader (IELTS & CEFR)
            </h1>
            <p className="mt-1 text-sm text-navy-600 dark:text-navy-400">
              Instant 4-criteria examiner band score, sentence-level grammar
              corrections, Uzbek feedback, and a C1 / Band 8.0+ model rewrite.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCustomMode((v) => !v)}
            className={`self-start rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
              customMode
                ? "border-brand-teal bg-brand-teal text-white"
                : "border-navy-400/60 dark:border-navy-800 bg-white dark:bg-navy-900"
            }`}
          >
            {customMode ? "← Back to 2020–2026 Prompts" : "+ Use Custom Prompt"}
          </button>
        </div>

        {/* Prompt Picker (when not in custom mode) */}
        {!customMode && (
          <section className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {TASK_FILTER_PILLS.map((pill) => (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => setTaskFilter(pill.value)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors ${
                    taskFilter === pill.value
                      ? "border-brand-blue bg-brand-blue text-white"
                      : "border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 text-navy-950 dark:text-navy-200"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {filteredPrompts.map((p) => {
                const active = selectedPrompt.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => choosePrompt(p)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "border-brand-blue bg-brand-blue/10 dark:bg-brand-blue/20 ring-2 ring-brand-blue/25"
                        : "border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 hover:border-brand-blue/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="rounded bg-brand-teal/15 px-2 py-0.5 text-[10px] font-extrabold text-brand-teal">
                        {p.year}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-navy-600 dark:text-navy-400">
                        {p.task_type.replace("_", " ")} • {p.min_words}w
                      </span>
                    </div>
                    <h3 className="text-xs font-extrabold text-navy-950 dark:text-slate-100 line-clamp-2">
                      {p.title}
                    </h3>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Split-Screen Writing Workspace + Evaluation */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Writing Editor */}
          <form
            onSubmit={handleGrade}
            className="lg:col-span-6 rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 sm:p-6 shadow-panel space-y-4"
          >
            {customMode ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={customExamType}
                    onChange={(e) =>
                      setCustomExamType(e.target.value as ExamType)
                    }
                    className="rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-bold"
                  >
                    <option value="IELTS">IELTS</option>
                    <option value="CEFR">CEFR Multilevel</option>
                  </select>
                  <select
                    value={customTaskType}
                    onChange={(e) =>
                      setCustomTaskType(e.target.value as WritingTaskType)
                    }
                    className="rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-bold"
                  >
                    <option value="ielts_task2">IELTS Task 2 (250w)</option>
                    <option value="ielts_task1">IELTS Task 1 (150w)</option>
                    <option value="cefr_essay">CEFR Essay (250w)</option>
                    <option value="cefr_letter">CEFR Letter (150w)</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Topic title"
                  className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2 text-sm font-bold"
                />
                <textarea
                  rows={3}
                  value={customPromptText}
                  onChange={(e) => setCustomPromptText(e.target.value)}
                  placeholder="Paste your IELTS or CEFR essay question here..."
                  className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-3 text-xs"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/5 dark:bg-navy-950 p-4 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-brand-blue dark:text-brand-teal uppercase tracking-wider">
                    {selectedPrompt.exam_type} • {selectedPrompt.year} Topic
                  </span>
                  <span className="text-navy-600 dark:text-navy-400">
                    Min {selectedPrompt.min_words} words •{" "}
                    {selectedPrompt.recommended_minutes} min
                  </span>
                </div>
                <h2 className="text-sm font-extrabold text-navy-950 dark:text-white">
                  {selectedPrompt.title}
                </h2>
                <p className="text-xs leading-relaxed text-navy-950 dark:text-navy-200">
                  {selectedPrompt.prompt}
                </p>
              </div>
            )}

            {/* Timer + Word Count Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-teal" />
                <span className="text-sm font-extrabold tabular-nums">
                  {formatClock(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="rounded-lg bg-white dark:bg-navy-900 border border-navy-400/50 dark:border-navy-800 p-1.5"
                  title={timerRunning ? "Pause timer" : "Start timer"}
                >
                  {timerRunning ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(selectedPrompt.recommended_minutes * 60);
                  }}
                  className="rounded-lg bg-white dark:bg-navy-900 border border-navy-400/50 dark:border-navy-800 p-1.5"
                  title="Reset timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                className={`text-xs font-extrabold tabular-nums ${
                  wordCount >= activeMinWords
                    ? "text-brand-emerald"
                    : "text-brand-amber"
                }`}
              >
                {wordCount} / {activeMinWords}+ words
              </div>
            </div>

            <textarea
              rows={13}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Write your full response here (Introduction, Body Paragraphs, Conclusion)..."
              className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 p-4 text-sm leading-relaxed text-navy-950 dark:text-slate-100 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
            />

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-brand-rose/40 bg-brand-rose/10 p-3 text-xs font-semibold text-brand-rose">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={grading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue py-3.5 text-sm font-bold text-white shadow-panel hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {grading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  AI Examiner is grading your essay...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Grade My Essay with AI
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* RIGHT: Examiner Report */}
          <section className="lg:col-span-6 space-y-4">
            {activeSubmission ? (
              <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 sm:p-6 shadow-panel space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-400/30 dark:border-navy-800 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                      Official AI Examiner Report
                    </span>
                    <h2 className="text-xl font-extrabold text-brand-blue dark:text-brand-teal flex items-center gap-2 mt-0.5">
                      <Award className="h-5 w-5" />
                      {activeSubmission.overall_score}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowUzbek((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-teal/50 px-3 py-1.5 text-xs font-bold text-brand-teal hover:bg-brand-teal hover:text-white transition-colors"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    {showUzbek ? "Show English Advice" : "O‘zbekcha Maslahat"}
                  </button>
                </div>

                {/* 4 Official Criteria */}
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      label: "Task Response",
                      data: activeSubmission.evaluation_json.criteria
                        .task_response,
                    },
                    {
                      label: "Coherence & Cohesion",
                      data: activeSubmission.evaluation_json.criteria
                        .coherence_cohesion,
                    },
                    {
                      label: "Lexical Resource",
                      data: activeSubmission.evaluation_json.criteria
                        .lexical_resource,
                    },
                    {
                      label: "Grammatical Range",
                      data: activeSubmission.evaluation_json.criteria
                        .grammatical_range,
                    },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-3.5"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-extrabold">
                          {c.label}
                        </span>
                        <span className="rounded-md bg-brand-blue/15 px-2 py-0.5 text-xs font-extrabold tabular-nums text-brand-blue dark:text-brand-teal">
                          {c.data.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-navy-600 dark:text-navy-400">
                        {c.data.feedback}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Strengths & Improvements */}
                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-brand-emerald/40 bg-brand-emerald/10 p-3.5 space-y-1.5">
                    <span className="font-extrabold text-brand-emerald flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Strengths
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-navy-950 dark:text-slate-200">
                      {activeSubmission.evaluation_json.strengths.map(
                        (s, i) => (
                          <li key={i}>{s}</li>
                        )
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-brand-amber/40 bg-brand-amber/10 p-3.5 space-y-1.5">
                    <span className="font-extrabold text-brand-amber">
                      {showUzbek
                        ? "Yaxshilash uchun maslahatlar (UZ)"
                        : "How to Reach Higher Band"}
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-navy-950 dark:text-slate-200">
                      {(showUzbek
                        ? activeSubmission.evaluation_json.improvements_uz
                        : activeSubmission.evaluation_json.improvements_en
                      ).map((imp, i) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Sentence-level Corrections */}
                {activeSubmission.evaluation_json.corrections.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                      Sentence-Level Corrections
                    </h3>
                    <div className="space-y-2">
                      {activeSubmission.evaluation_json.corrections.map(
                        (cor, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 p-3 text-xs space-y-1"
                          >
                            <p className="line-through text-brand-rose">
                              {cor.original}
                            </p>
                            <p className="font-bold text-brand-emerald">
                              ✓ {cor.corrected}
                            </p>
                            <p className="text-[11px] text-navy-600 dark:text-navy-400">
                              {showUzbek ? cor.reason_uz : cor.reason_en}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* C1 / Band 8.0+ Rewrite */}
                <details className="rounded-xl border border-brand-teal/40 bg-brand-teal/5 p-4">
                  <summary className="cursor-pointer text-xs font-extrabold text-brand-teal">
                    View Polished C1 / Band 8.0+ Model Version
                  </summary>
                  <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-navy-950 dark:text-slate-200">
                    {activeSubmission.evaluation_json.improved_c1_version}
                  </p>
                </details>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-navy-400/60 dark:border-navy-800 bg-white/70 dark:bg-navy-900/70 p-10 text-center space-y-3">
                <Sparkles className="mx-auto h-10 w-10 text-brand-teal" />
                <h2 className="text-base font-extrabold">
                  Ready for Instant Examiner Feedback
                </h2>
                <p className="text-xs text-navy-600 dark:text-navy-400 max-w-sm mx-auto leading-relaxed">
                  Pick any 2020–2026 IELTS or CEFR Multilevel writing prompt on
                  the left, write your essay, and click{" "}
                  <strong>Grade My Essay with AI</strong>.
                </p>
              </div>
            )}

            {/* Writing History */}
            {history.length > 0 && (
              <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-600 dark:text-navy-400 flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5" />
                  Previous Graded Essays ({history.length})
                </h3>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSubmission(item)}
                      className="w-full flex items-center justify-between rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 px-3.5 py-2.5 text-left hover:border-brand-blue transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-bold text-navy-950 dark:text-slate-100">
                          {item.prompt_title}
                        </p>
                        <p className="text-[10px] text-navy-600 dark:text-navy-400 tabular-nums">
                          {item.word_count} words •{" "}
                          {new Date(item.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-brand-blue/15 px-2.5 py-1 text-[11px] font-extrabold text-brand-blue dark:text-brand-teal">
                        {item.overall_score}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
