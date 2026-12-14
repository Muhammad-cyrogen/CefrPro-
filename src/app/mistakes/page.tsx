"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  RotateCcw,
  CheckCircle2,
  XCircle,
  Languages,
  Loader2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { PublicUser, TestQuestion } from "@/types";

interface MistakeRow {
  id: string;
  test_id: string;
  exam_label: string;
  topic: string;
  question: TestQuestion;
  user_answer_label: string;
  created_at: string;
}

export default function MistakesPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [mistakes, setMistakes] = useState<MistakeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [retryMap, setRetryMap] = useState<Record<string, string>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [uzMap, setUzMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/mistakes").then((r) => (r.ok ? r.json() : { mistakes: [] })),
    ])
      .then(([meJson, mJson]) => {
        if (!mounted) return;
        if (!meJson.user) {
          router.replace("/login");
          return;
        }
        setUser(meJson.user);
        setMistakes(mJson.mistakes ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  function isRetryCorrect(item: MistakeRow, val: string): boolean {
    if (!val.trim()) return false;
    if (item.question.type === "gap_fill") {
      const norm = val.trim().toLowerCase();
      const valid = [
        item.question.correct_answer_text,
        ...(item.question.accepted_answers ?? []),
      ].map((s) => s.trim().toLowerCase());
      return valid.includes(norm);
    }
    return Number(val) === item.question.correct_option_index;
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-rose/15 px-3 py-1 text-xs font-extrabold text-brand-rose mb-2">
              <RotateCcw className="h-3.5 w-3.5" />
              Active Mistake Bank
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-slate-50">
              Review & Master Your Mistakes
            </h1>
            <p className="text-sm text-navy-600 dark:text-navy-400">
              Re-attempt questions you previously missed and check AI-verified
              explanations.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-brand-blue px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            New Exam
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm font-semibold text-navy-600 dark:text-navy-400">
            <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
            Loading your mistake bank...
          </div>
        ) : mistakes.length === 0 ? (
          <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-12 text-center space-y-3">
            <Sparkles className="mx-auto h-10 w-10 text-brand-emerald" />
            <h2 className="text-lg font-extrabold">No mistakes recorded yet!</h2>
            <p className="text-sm text-navy-600 dark:text-navy-400">
              Complete exams on your Dashboard — any missed questions will
              appear here automatically for targeted practice.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {mistakes.map((item) => {
              const chosen = retryMap[item.id] ?? "";
              const checked = Boolean(checkedMap[item.id]);
              const ok = checked && isRetryCorrect(item, chosen);
              const showUz = Boolean(uzMap[item.id]);

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-brand-blue/12 dark:bg-brand-teal/15 px-2.5 py-1 text-xs font-bold text-brand-blue dark:text-brand-teal">
                        {item.exam_label}
                      </span>
                      <span className="text-xs text-navy-600 dark:text-navy-400">
                        {item.topic}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-brand-rose">
                      Previous answer: {item.user_answer_label}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-navy-950 dark:text-slate-100">
                    Q{item.question.id}. {item.question.prompt}
                  </p>

                  {item.question.type === "gap_fill" ? (
                    <input
                      type="text"
                      value={chosen}
                      onChange={(e) =>
                        setRetryMap((p) => ({ ...p, [item.id]: e.target.value }))
                      }
                      placeholder="Try typing the correct answer..."
                      className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2.5 text-sm"
                    />
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {item.question.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setRetryMap((p) => ({
                              ...p,
                              [item.id]: String(idx),
                            }))
                          }
                          className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all ${
                            chosen === String(idx)
                              ? "border-brand-blue bg-brand-blue/15 text-navy-950 dark:text-white"
                              : "border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950/60"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={!chosen.trim()}
                      onClick={() =>
                        setCheckedMap((p) => ({ ...p, [item.id]: true }))
                      }
                      className="rounded-xl bg-brand-emerald px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                    >
                      Check Retry
                    </button>

                    <Link
                      href={`/exam/${encodeURIComponent(item.test_id)}/result`}
                      className="text-xs font-bold text-brand-blue dark:text-brand-teal hover:underline"
                    >
                      Open Full Smart Review →
                    </Link>
                  </div>

                  {checked && (
                    <div
                      className={`rounded-xl border p-3.5 space-y-2 text-xs ${
                        ok
                          ? "border-brand-emerald/40 bg-brand-emerald/10"
                          : "border-brand-rose/40 bg-brand-rose/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 font-extrabold ${
                            ok ? "text-brand-emerald" : "text-brand-rose"
                          }`}
                        >
                          {ok ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          {ok
                            ? "Mastered! Correct answer."
                            : `Still incorrect. Correct: ${item.question.correct_answer_text}`}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setUzMap((p) => ({ ...p, [item.id]: !p[item.id] }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-navy-900 px-2.5 py-1 font-bold text-brand-blue dark:text-brand-teal"
                        >
                          <Languages className="h-3.5 w-3.5" />
                          {showUz ? "EN" : "UZ"}
                        </button>
                      </div>
                      <p className="italic text-navy-950 dark:text-navy-200">
                        &ldquo;{item.question.evidence_quote}&rdquo;
                      </p>
                      <p className="text-navy-950 dark:text-slate-200">
                        {showUz
                          ? item.question.explanation_uz
                          : item.question.explanation_en}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
