"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Target,
  Trophy,
  Zap,
  GraduationCap,
  BookOpen,
  Headphones,
  FileText,
  ArrowRight,
  Loader2,
  AlertCircle,
  Clock,
  CheckCircle2,
  Database,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type {
  ExamLevel,
  ExamSkill,
  ExamType,
  PublicUser,
  TopicOption,
} from "@/types";

interface DashboardData {
  user: PublicUser | null;
  stats?: {
    estimatedLevel: string;
    rank: number;
    totalStudents: number;
    dailyLimit: number;
    dailyUsed: number;
    dailyRemaining: number;
  };
  recentResults?: Array<{
    id: string;
    test_id: string;
    correct_answers: number;
    total_questions: number;
    accuracy: number;
    earned_points: number;
    estimated_grade: string;
    created_at: string;
    test?: {
      id: string;
      exam_type: ExamType;
      level: ExamLevel;
      skill: ExamSkill;
      topic: string;
      question_count: number;
    };
  }>;
  system?: {
    supabaseConnected: boolean;
    geminiConnected: boolean;
  };
}

const EXAM_LEVEL_PILLS: Array<{
  label: string;
  exam_type: ExamType;
  level: ExamLevel;
  multiplier: string;
}> = [
  { label: "CEFR A2", exam_type: "CEFR", level: "A2", multiplier: "1.0x" },
  { label: "CEFR B1", exam_type: "CEFR", level: "B1", multiplier: "1.5x" },
  { label: "CEFR B2", exam_type: "CEFR", level: "B2", multiplier: "2.0x" },
  { label: "CEFR C1", exam_type: "CEFR", level: "C1", multiplier: "3.0x" },
  { label: "IELTS Academic", exam_type: "IELTS", level: "Academic", multiplier: "3.0x" },
  { label: "IELTS General", exam_type: "IELTS", level: "General", multiplier: "3.0x" },
];

const SKILL_PILLS: Array<{
  value: ExamSkill;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: "Reading", label: "Reading", icon: BookOpen },
  { value: "Listening", label: "Listening", icon: Headphones },
  { value: "Grammar", label: "Grammar & Vocabulary", icon: FileText },
];

const TOPIC_CHIPS: TopicOption[] = [
  "Random",
  "Technology",
  "Environment",
  "Science",
  "History",
  "Business",
];

const LENGTH_PILLS: Array<{ count: 10 | 20 | 40; label: string; time: string }> = [
  { count: 10, label: "10 Questions", time: "15 min" },
  { count: 20, label: "20 Questions", time: "30 min" },
  { count: 40, label: "Full Mock (40)", time: "50–60 min" },
];

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);

  const [selectedExam, setSelectedExam] = useState(EXAM_LEVEL_PILLS[2]); // CEFR B2
  const [skill, setSkill] = useState<ExamSkill>("Reading");
  const [topic, setTopic] = useState<TopicOption>("Random");
  const [questionCount, setQuestionCount] = useState<10 | 20 | 40>(10);

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((json: DashboardData) => {
        if (!mounted) return;
        if (!json.user) {
          router.replace("/login");
          return;
        }
        setData(json);
        setLoadingPage(false);
      })
      .catch(() => {
        if (mounted) router.replace("/login");
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  async function handleStartTest(forceNew = false) {
    setGenError(null);
    setStatusNote(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/tests/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exam_type: selectedExam.exam_type,
          level: selectedExam.level,
          skill,
          topic,
          question_count: questionCount,
          force_new: forceNew,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setGenError(json.error || "Failed to start test.");
        setGenerating(false);
        return;
      }

      if (json.exam && json.testId) {
        try {
          sessionStorage.setItem(
            `cefrpro-exam-${json.testId}`,
            JSON.stringify(json.exam)
          );
        } catch {
          // ignore storage quota
        }
      }

      if (json.source === "shared_bank") {
        setStatusNote("Loaded instantly from Shared Test Bank (<1s)!");
      } else if (json.source === "gemini") {
        setStatusNote("Generated fresh exam with Gemini 2.5 Flash!");
      }

      router.push(`/exam/${encodeURIComponent(json.testId)}`);
    } catch {
      setGenError("Network error while generating test.");
      setGenerating(false);
    }
  }

  if (loadingPage || !data?.user) {
    return (
      <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-3 text-sm font-semibold text-navy-600 dark:text-navy-400">
            <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
            Loading your CefrPro workspace...
          </div>
        </div>
      </div>
    );
  }

  const { user, stats, recentResults = [], system } = data;

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Banner */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy-950 dark:text-slate-50 sm:text-3xl">
              Hello, {user.first_name}! Ready to level up?
            </h1>
            <p className="mt-1 text-sm text-navy-600 dark:text-navy-400">
              Select your target exam below — we serve verified tests from the
              Shared Bank first and generate fresh AI exams with Gemini 2.5
              Flash.
            </p>
          </div>
          {system && (!system.supabaseConnected || !system.geminiConnected) && (
            <div className="inline-flex items-center gap-2 self-start rounded-xl border border-navy-400/50 dark:border-navy-800 bg-white/80 dark:bg-navy-900 px-3.5 py-2 text-xs font-semibold text-navy-600 dark:text-navy-400">
              <Database className="h-3.5 w-3.5 text-brand-teal" />
              {system.geminiConnected ? "Gemini Live" : "Demo Fallback Bank"} •{" "}
              {system.supabaseConnected ? "Supabase Live" : "Local Demo DB"}
            </div>
          )}
        </div>

        {/* Top 4 KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                Estimated Level
              </span>
              <GraduationCap className="h-5 w-5 text-brand-blue dark:text-brand-teal" />
            </div>
            <p className="mt-3 text-xl font-extrabold text-navy-950 dark:text-slate-50">
              {stats?.estimatedLevel ?? "CEFR B1"}
            </p>
            <p className="mt-1 text-xs text-navy-600 dark:text-navy-400 tabular-nums">
              {user.tests_completed} tests • 🔥 {user.streak_days ?? 0}-day
              streak
            </p>
          </div>

          <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                Average Accuracy
              </span>
              <Target className="h-5 w-5 text-brand-emerald" />
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-navy-950 dark:text-slate-50">
              {user.average_accuracy.toFixed(1)}%
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-navy-200 dark:bg-navy-800">
              <div
                className="h-full rounded-full bg-brand-emerald transition-all"
                style={{ width: `${Math.min(100, user.average_accuracy)}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                Leaderboard Rank
              </span>
              <Trophy className="h-5 w-5 text-brand-amber" />
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-navy-950 dark:text-slate-50">
              #{stats?.rank ?? 1}
            </p>
            <p className="mt-1 text-xs text-navy-600 dark:text-navy-400 tabular-nums">
              {user.weighted_score.toFixed(1)} weighted pts • Top of{" "}
              {stats?.totalStudents ?? 1}
            </p>
          </div>

          <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                Daily AI Limit
              </span>
              <Zap className="h-5 w-5 text-brand-teal" />
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-navy-950 dark:text-slate-50">
              {stats?.dailyRemaining ?? 3} / {stats?.dailyLimit ?? 3}{" "}
              <span className="text-sm font-semibold text-navy-600 dark:text-navy-400">
                Left
              </span>
            </p>
            <p className="mt-1 text-xs text-navy-600 dark:text-navy-400">
              Shared Bank tests are unlimited
            </p>
          </div>
        </section>

        {/* 1-Click Pill/Chip AI Test Generator */}
        <section className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 sm:p-8 shadow-panel space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-navy-400/30 dark:border-navy-800 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue/15 text-brand-blue dark:text-brand-teal">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-navy-950 dark:text-slate-50">
                  1-Click AI Exam Generator
                </h2>
                <p className="text-xs text-navy-600 dark:text-navy-400">
                  Tap pills below to launch an authentic timed exam immediately
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-brand-emerald/12 px-3 py-1 text-xs font-bold text-brand-emerald tabular-nums">
              Multiplier: {selectedExam.multiplier} / correct answer
            </span>
          </div>

          {/* 1. Exam & Level Pills */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
              1. Exam & Target Level
            </label>
            <div className="flex flex-wrap gap-2">
              {EXAM_LEVEL_PILLS.map((item) => {
                const active = item.label === selectedExam.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedExam(item)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-all border ${
                      active
                        ? "border-brand-blue bg-brand-blue text-white shadow-sm"
                        : "border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-800/70 text-navy-950 dark:text-navy-200 hover:border-brand-blue/60"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`ml-2 text-[11px] font-semibold tabular-nums ${
                        active ? "text-blue-100" : "text-navy-600 dark:text-navy-400"
                      }`}
                    >
                      {item.multiplier}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Skill Pills */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
              2. Skill Module
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SKILL_PILLS.map((s) => {
                const Icon = s.icon;
                const active = skill === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setSkill(s.value)}
                    className={`flex items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-sm font-bold border transition-all ${
                      active
                        ? "border-brand-teal bg-brand-teal text-white shadow-sm"
                        : "border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-800/70 text-navy-950 dark:text-navy-200 hover:border-brand-teal/60"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Topic Chips & Length Pills */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                3. Topic Focus
              </label>
              <div className="flex flex-wrap gap-2">
                {TOPIC_CHIPS.map((t) => {
                  const active = topic === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`rounded-full px-3.5 py-2 text-xs font-bold border transition-all ${
                        active
                          ? "border-brand-blue bg-brand-blue text-white"
                          : "border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-800/70 text-navy-950 dark:text-navy-200 hover:border-brand-blue/60"
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                4. Exam Length
              </label>
              <div className="grid grid-cols-3 gap-2">
                {LENGTH_PILLS.map((len) => {
                  const active = questionCount === len.count;
                  return (
                    <button
                      key={len.count}
                      type="button"
                      onClick={() => setQuestionCount(len.count)}
                      className={`rounded-xl px-2.5 py-2 text-center border transition-all ${
                        active
                          ? "border-brand-blue bg-brand-blue text-white"
                          : "border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-800/70 text-navy-950 dark:text-navy-200 hover:border-brand-blue/60"
                      }`}
                    >
                      <div className="text-xs font-bold">{len.label}</div>
                      <div
                        className={`text-[10px] tabular-nums ${
                          active
                            ? "text-blue-100"
                            : "text-navy-600 dark:text-navy-400"
                        }`}
                      >
                        {len.time}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {genError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-brand-rose/40 bg-brand-rose/10 p-3.5 text-sm text-brand-rose">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{genError}</span>
            </div>
          )}

          {statusNote && (
            <div className="flex items-center gap-2 rounded-xl border border-brand-emerald/40 bg-brand-emerald/10 p-3 text-sm font-semibold text-brand-emerald">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusNote}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={generating}
              onClick={() => handleStartTest(false)}
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-brand-blue px-7 py-3.5 text-sm font-bold text-white shadow-panel hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Preparing Your Exam...
                </>
              ) : (
                <>
                  Launch {selectedExam.label} {skill} ({questionCount} Qs)
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <button
              type="button"
              disabled={generating}
              onClick={() => handleStartTest(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950 px-4 py-3.5 text-xs font-bold text-navy-950 dark:text-navy-200 hover:border-brand-teal disabled:opacity-50 transition-colors"
              title="Force a brand-new AI generation using 1 daily quota"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-teal" />
              Force Fresh AI Test
            </button>
          </div>
        </section>

        {/* Recent Completed Tests */}
        <section className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy-950 dark:text-slate-50">
              Recent Exam History
            </h2>
            <Link
              href="/leaderboard"
              className="text-xs font-bold text-brand-blue dark:text-brand-teal hover:underline"
            >
              Compare on Leaderboard →
            </Link>
          </div>

          {recentResults.length === 0 ? (
            <div className="rounded-xl border border-dashed border-navy-400/50 dark:border-navy-800 p-8 text-center">
              <p className="text-sm font-semibold text-navy-600 dark:text-navy-400">
                No completed exams yet. Launch your first AI test above!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-navy-400/40 dark:border-navy-800 text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                    <th className="py-3 pr-4">Exam & Topic</th>
                    <th className="py-3 px-3">Score</th>
                    <th className="py-3 px-3">Estimated Grade</th>
                    <th className="py-3 px-3">Points</th>
                    <th className="py-3 pl-3 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-400/25 dark:divide-navy-800">
                  {recentResults.map((res) => (
                    <tr
                      key={res.id}
                      className="hover:bg-navy-200/30 dark:hover:bg-navy-800/40 transition-colors"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="font-bold text-navy-950 dark:text-slate-100">
                          {res.test
                            ? `${res.test.exam_type} ${res.test.level} • ${res.test.skill}`
                            : "Completed Exam"}
                        </div>
                        <div className="text-xs text-navy-600 dark:text-navy-400 flex items-center gap-1.5 mt-0.5">
                          <Clock className="h-3 w-3" />
                          {res.test?.topic ?? "General"} •{" "}
                          {new Date(res.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 tabular-nums font-bold">
                        {res.correct_answers}/{res.total_questions}{" "}
                        <span className="text-xs font-semibold text-navy-600 dark:text-navy-400">
                          ({res.accuracy}%)
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="rounded-lg bg-brand-blue/12 dark:bg-brand-teal/15 px-2.5 py-1 text-xs font-bold text-brand-blue dark:text-brand-teal">
                          {res.estimated_grade}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 tabular-nums font-bold text-brand-emerald">
                        +{res.earned_points}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <Link
                          href={`/exam/${res.test_id}/result`}
                          className="inline-flex items-center gap-1 rounded-lg border border-navy-400/50 dark:border-navy-800 px-3 py-1.5 text-xs font-bold text-navy-950 dark:text-slate-100 hover:border-brand-blue hover:text-brand-blue dark:hover:border-brand-teal dark:hover:text-brand-teal transition-colors"
                        >
                          Smart Review
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
