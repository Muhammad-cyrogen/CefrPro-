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
  BarChart3,
  Archive,
  PenTool,
  Users,
  ClipboardList,
  Compass,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useLanguage } from "@/components/LanguageProvider";
import {
  EXAM_ARCHIVE_2020_2026,
  type ExamArchivePack,
} from "@/lib/exam-archive";
import type {
  ClassroomAssignmentRecord,
  ExamLevel,
  ExamSkill,
  ExamType,
  PublicUser,
  StudentClassroomView,
  TopicOption,
  UserAnalytics,
} from "@/types";

interface DashboardData {
  user: PublicUser | null;
  stats?: {
    estimatedLevel: string;
    placementLevel?: string | null;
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
  const { t } = useLanguage();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);

  const [selectedExam, setSelectedExam] = useState(EXAM_LEVEL_PILLS[2]); // CEFR B2
  const [skill, setSkill] = useState<ExamSkill>("Reading");
  const [topic, setTopic] = useState<TopicOption>("Random");
  const [questionCount, setQuestionCount] = useState<10 | 20 | 40>(10);

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [archiveYear, setArchiveYear] = useState<string>("All");
  const [launchingArchiveId, setLaunchingArchiveId] = useState<string | null>(
    null
  );
  const [myClassrooms, setMyClassrooms] = useState<StudentClassroomView[]>([]);
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [joinMsg, setJoinMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/auth/me").then((res) => res.json()),
      fetch("/api/analytics").then((res) =>
        res.ok ? res.json() : { analytics: null }
      ),
      fetch("/api/classrooms/join").then((res) =>
        res.ok ? res.json() : { classrooms: [] }
      ),
    ])
      .then(
        ([json, analyticsJson, roomsJson]: [
          DashboardData,
          { analytics: UserAnalytics | null },
          { classrooms: StudentClassroomView[] }
        ]) => {
          if (!mounted) return;
          if (!json.user) {
            router.replace("/login");
            return;
          }
          setData(json);
          setAnalytics(analyticsJson.analytics ?? null);
          setMyClassrooms(roomsJson.classrooms ?? []);
          setLoadingPage(false);
        }
      )
      .catch(() => {
        if (mounted) router.replace("/login");
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  async function handleJoinGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    setJoinMsg(null);
    const res = await fetch("/api/classrooms/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ join_code: joinCodeInput }),
    });
    const json = await res.json();
    if (!res.ok) {
      setJoinMsg(json.error || "Invalid code.");
      return;
    }
    setJoinMsg(`Joined "${json.classroomName}"!`);
    setJoinCodeInput("");
    const refreshed = await fetch("/api/classrooms/join").then((r) => r.json());
    setMyClassrooms(refreshed.classrooms ?? []);
  }

  async function handleStartAssignment(a: ClassroomAssignmentRecord) {
    await handleLaunchArchivePack({
      id: a.id,
      year: "2025–2026",
      exam_type: a.exam_type,
      level: a.level,
      skill: a.skill,
      topic: a.topic,
      title: a.title,
      description: "",
      question_count: (a.question_count === 20 || a.question_count === 40
        ? a.question_count
        : 10) as 10 | 20 | 40,
    });
  }

  async function handleLaunchArchivePack(pack: ExamArchivePack) {
    setGenError(null);
    setStatusNote(null);
    setLaunchingArchiveId(pack.id);
    try {
      const res = await fetch("/api/tests/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exam_type: pack.exam_type,
          level: pack.level,
          skill: pack.skill,
          topic: pack.title,
          question_count: pack.question_count,
          force_new: false,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setGenError(json.error || "Could not launch archive exam.");
        setLaunchingArchiveId(null);
        return;
      }
      if (json.exam && json.testId) {
        try {
          sessionStorage.setItem(
            `cefrpro-exam-${json.testId}`,
            JSON.stringify(json.exam)
          );
        } catch {
          // ignore
        }
      }
      router.push(`/exam/${encodeURIComponent(json.testId)}`);
    } catch {
      setGenError("Network error while launching archive exam.");
      setLaunchingArchiveId(null);
    }
  }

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
              {t("dash.greeting")}, {user.first_name}! {t("dash.ready")}
            </h1>
            <p className="mt-1 text-sm text-navy-600 dark:text-navy-400">
              {t("dash.subtitle")}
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
                {t("dash.estLevel")}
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
                {t("dash.avgAcc")}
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
                {t("dash.rank")}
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
                {t("dash.dailyLimit")}
              </span>
              <Zap className="h-5 w-5 text-brand-teal" />
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-brand-emerald">
              ∞ PRO
            </p>
            <p className="mt-1 text-xs text-navy-600 dark:text-navy-400">
              {t("dash.sharedUnlimited")}
            </p>
          </div>
        </section>

        {/* Placement Test Diagnostic Banner */}
        <section className="rounded-2xl border border-brand-teal/40 bg-gradient-to-r from-brand-teal/10 via-white to-brand-blue/10 dark:from-brand-teal/15 dark:via-navy-900 dark:to-brand-blue/15 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-teal/20 text-brand-teal">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                  {t("dash.placementBadge")}
                </span>
                {stats?.placementLevel ? (
                  <>
                    <h2 className="mt-0.5 text-base font-extrabold text-navy-950 dark:text-slate-50">
                      {t("dash.placementDone")}{" "}
                      <span className="text-brand-blue dark:text-brand-teal">
                        {stats.placementLevel}
                      </span>
                    </h2>
                    <p className="mt-0.5 text-xs text-navy-600 dark:text-navy-400">
                      {t("dash.placementSub")}
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="mt-0.5 text-base font-extrabold text-navy-950 dark:text-slate-50">
                      {t("dash.placementTitle")}
                    </h2>
                    <p className="mt-0.5 text-xs text-navy-600 dark:text-navy-400">
                      {t("dash.placementSub")}
                    </p>
                  </>
                )}
              </div>
            </div>
            <Link
              href="/placement"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-teal px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-teal-700 transition-colors"
            >
              {stats?.placementLevel
                ? t("dash.placementRetake")
                : t("dash.placementCta")}
              <ArrowRight className="h-4 w-4" />
            </Link>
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
                  {t("dash.genTitle")}
                </h2>
                <p className="text-xs text-navy-600 dark:text-navy-400">
                  {t("dash.genSub")}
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

        {/* 2020–2026 Real Exam Archive (IELTS & CEFR Multilevel Style) */}
        <section className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-sm space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-teal/15 text-brand-teal">
                <Archive className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-navy-950 dark:text-slate-50">
                  {t("dash.archiveTitle")}
                </h2>
                <p className="text-xs text-navy-600 dark:text-navy-400">
                  {t("dash.archiveSub")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["All", "2025–2026", "2024", "2023", "2022", "2021", "2020"].map(
                (yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setArchiveYear(yr)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                      archiveYear === yr
                        ? "border-brand-teal bg-brand-teal text-white"
                        : "border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950 text-navy-600 dark:text-navy-400"
                    }`}
                  >
                    {yr}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EXAM_ARCHIVE_2020_2026.filter(
              (p) => archiveYear === "All" || p.year === archiveYear
            ).map((pack) => {
              const busy = launchingArchiveId === pack.id;
              return (
                <div
                  key={pack.id}
                  className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-brand-blue/15 px-2 py-0.5 text-[10px] font-extrabold text-brand-blue dark:text-brand-teal">
                        {pack.year}
                      </span>
                      <span className="text-[10px] font-bold text-navy-600 dark:text-navy-400">
                        {pack.exam_type} {pack.level} • {pack.skill}
                      </span>
                    </div>
                    <h3 className="text-xs font-extrabold text-navy-950 dark:text-slate-100 leading-snug">
                      {pack.title}
                    </h3>
                    <p className="text-[11px] text-navy-600 dark:text-navy-400 leading-relaxed">
                      {pack.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(launchingArchiveId) || generating}
                    onClick={() => handleLaunchArchivePack(pack)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-blue/12 dark:bg-brand-teal/15 py-2 text-xs font-bold text-brand-blue dark:text-brand-teal hover:bg-brand-blue hover:text-white dark:hover:bg-brand-teal dark:hover:text-white disabled:opacity-50 transition-colors"
                  >
                    {busy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5" />
                    )}
                    {busy ? "Opening..." : `Start (${pack.question_count} Qs)`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Advanced Student Analytics */}
        {analytics && (
          <section className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue/15 text-brand-blue dark:text-brand-teal">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-navy-950 dark:text-slate-50">
                    {t("dash.analyticsTitle")}
                  </h2>
                  <p className="text-xs text-navy-600 dark:text-navy-400">
                    {t("dash.weakest")}:{" "}
                    <strong className="text-brand-amber">
                      {analytics.weakest_area}
                    </strong>
                  </p>
                </div>
              </div>

              <Link
                href="/writing"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-teal px-3.5 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                <PenTool className="h-3.5 w-3.5" />
                AI Writing Grader
                {analytics.average_writing_band > 0
                  ? ` (Avg ${analytics.average_writing_band})`
                  : ""}
              </Link>
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
              {/* Readiness + Weekly Bar Chart */}
              <div className="lg:col-span-7 rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                    Recent Accuracy Trend
                  </span>
                  <span className="rounded-lg bg-brand-emerald/15 px-2.5 py-1 text-xs font-extrabold tabular-nums text-brand-emerald">
                    Exam Readiness: {analytics.readiness_percent}%
                  </span>
                </div>

                {analytics.weekly_trend.length === 0 ? (
                  <p className="py-8 text-center text-xs text-navy-600 dark:text-navy-400">
                    Complete exams to see your score progression chart.
                  </p>
                ) : (
                  <div className="flex items-end gap-2 h-32 pt-2">
                    {analytics.weekly_trend.map((pt, idx) => (
                      <div
                        key={idx}
                        className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                      >
                        <span className="text-[10px] font-bold tabular-nums text-navy-600 dark:text-navy-400">
                          {pt.accuracy}%
                        </span>
                        <div className="w-full max-w-[36px] rounded-t-lg bg-brand-blue/80 dark:bg-brand-teal transition-all"
                          style={{ height: `${Math.max(8, pt.accuracy)}%` }}
                        />
                        <span className="text-[10px] text-navy-600 dark:text-navy-400 truncate">
                          {pt.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Question Type Accuracy Breakdown */}
              <div className="lg:col-span-5 rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 p-4 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                  Accuracy by Question Type
                </span>
                {analytics.question_type_accuracy.length === 0 ? (
                  <p className="py-8 text-center text-xs text-navy-600 dark:text-navy-400">
                    No question-type diagnostics yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {analytics.question_type_accuracy.map((qt) => (
                      <div key={qt.type} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span>{qt.label}</span>
                          <span className="tabular-nums text-navy-600 dark:text-navy-400">
                            {qt.accuracy}% ({qt.correct}/{qt.total})
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-navy-400/30 dark:bg-navy-800">
                          <div
                            className={`h-full rounded-full ${
                              qt.accuracy >= 70
                                ? "bg-brand-emerald"
                                : qt.accuracy >= 50
                                ? "bg-brand-amber"
                                : "bg-brand-rose"
                            }`}
                            style={{ width: `${qt.accuracy}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Teacher Groups & Assigned Homework */}
        <section className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-sm space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue/15 text-brand-blue dark:text-brand-teal">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-navy-950 dark:text-slate-50">
                  {t("dash.teacherGroups")}
                </h2>
                <p className="text-xs text-navy-600 dark:text-navy-400">
                  {t("dash.teacherGroupsSub")}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleJoinGroup}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                placeholder="CEFR-XXXX"
                className="w-36 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-extrabold tracking-wider uppercase"
              />
              <button
                type="submit"
                className="rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Join Group
              </button>
            </form>
          </div>

          {joinMsg && (
            <p className="text-xs font-bold text-brand-teal">{joinMsg}</p>
          )}

          {myClassrooms.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {myClassrooms.map((room) => (
                <div
                  key={room.id}
                  className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold">{room.name}</h3>
                      <p className="text-[11px] text-navy-600 dark:text-navy-400">
                        Teacher: {room.teacher_name} • {room.target_level}
                      </p>
                    </div>
                    <span className="rounded bg-brand-teal/15 px-2 py-0.5 text-[10px] font-extrabold text-brand-teal">
                      {room.join_code}
                    </span>
                  </div>

                  {room.assignments.length === 0 ? (
                    <p className="text-xs text-navy-600 dark:text-navy-400">
                      No homework assigned yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {room.assignments.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-navy-400/30 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold flex items-center gap-1.5">
                              <ClipboardList className="h-3.5 w-3.5 text-brand-amber shrink-0" />
                              {a.title}
                            </p>
                            <p className="text-[10px] text-navy-600 dark:text-navy-400">
                              {a.exam_type} {a.level} • {a.skill} ({a.question_count}Q)
                              {a.due_date ? ` • Due ${a.due_date}` : ""}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={Boolean(launchingArchiveId)}
                            onClick={() => handleStartAssignment(a)}
                            className="shrink-0 rounded-lg bg-brand-blue px-3 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700"
                          >
                            Start
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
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
