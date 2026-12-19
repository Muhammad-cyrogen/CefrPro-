"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  Clock,
  BookOpen,
  Headphones,
  FileText,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Loader2,
  Sparkles,
  Award,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useLanguage } from "@/components/LanguageProvider";
import type {
  ClientPlacementQuestion,
  PlacementEvaluationResult,
  PlacementSection,
} from "@/lib/placement-bank";
import type { PublicUser } from "@/types";

interface PlacementPayload {
  title: string;
  duration_seconds: number;
  reading: {
    title: string;
    passage: string;
  };
  listening: {
    title: string;
    transcript: string;
  };
  questions: ClientPlacementQuestion[];
}

type Stage = "intro" | "exam" | "result";

export default function PlacementPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const isUz = lang === "uz";

  const [user, setUser] = useState<PublicUser | null>(null);
  const [payload, setPayload] = useState<PlacementPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<Stage>("intro");
  const [activeSection, setActiveSection] =
    useState<PlacementSection>("grammar");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(12 * 60);
  const [fontSize, setFontSize] = useState(17);

  // Listening Web Speech API player state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [showTranscriptFallback, setShowTranscriptFallback] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Submission & result state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<PlacementEvaluationResult | null>(null);
  const [savedToProfile, setSavedToProfile] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [launchingRec, setLaunchingRec] = useState(false);

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    let mounted = true;
    Promise.all([
      fetch("/api/auth/me").then((r) => (r.ok ? r.json() : { user: null })),
      fetch("/api/placement").then((r) => r.json()),
    ])
      .then(([meJson, placeJson]) => {
        if (!mounted) return;
        setUser(meJson.user ?? null);
        setPayload(placeJson.placement ?? null);
        if (placeJson.placement?.duration_seconds) {
          setSecondsLeft(placeJson.placement.duration_seconds);
        }
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Countdown timer while exam is active
  useEffect(() => {
    if (stage !== "exam") return;
    if (secondsLeft <= 0) {
      void handleSubmit();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, secondsLeft <= 0]);

  function stopAudio() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  }

  function playOrToggleAudio() {
    if (!payload || !speechSupported) return;
    const synth = window.speechSynthesis;
    if (isSpeaking && !isPaused) {
      synth.pause();
      setIsPaused(true);
      return;
    }
    if (isSpeaking && isPaused) {
      synth.resume();
      setIsPaused(false);
      return;
    }

    synth.cancel();
    const u = new SpeechSynthesisUtterance(payload.listening.transcript);
    u.lang = "en-GB";
    u.rate = speechRate;
    const voices = synth.getVoices();
    const preferred =
      voices.find((v) => v.lang.startsWith("en-GB")) ||
      voices.find((v) => v.lang.startsWith("en-US")) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (preferred) u.voice = preferred;
    u.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    u.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utteranceRef.current = u;
    setIsSpeaking(true);
    setIsPaused(false);
    synth.speak(u);
  }

  function restartAudio() {
    stopAudio();
    window.setTimeout(() => {
      playOrToggleAudio();
    }, 80);
  }

  function handleChangeRate(rate: number) {
    setSpeechRate(rate);
    if (isSpeaking) {
      stopAudio();
    }
  }

  const sectionQuestions = useMemo(() => {
    if (!payload) return [];
    return payload.questions.filter((q) => q.section === activeSection);
  }, [payload, activeSection]);

  const answeredCount = Object.keys(answers).length;
  const totalCount = payload?.questions.length ?? 20;

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  async function handleSubmit() {
    if (submitting) return;
    stopAudio();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const json = await res.json();
      if (!res.ok || !json.result) {
        setSubmitError(json.error || "Could not evaluate placement test.");
        setSubmitting(false);
        return;
      }
      setResult(json.result);
      setSavedToProfile(Boolean(json.savedToProfile));
      setStage("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        isUz
          ? "Tarmoq xatosi. Qayta urinib ko‘ring."
          : "Network error. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLaunchRecommendedExam() {
    if (!result) return;
    if (!user) {
      router.push("/register");
      return;
    }
    setLaunchingRec(true);
    try {
      const res = await fetch("/api/tests/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exam_type: "CEFR",
          level: result.recommendedExamLevel,
          skill: result.recommendedSkill,
          topic: "Random",
          question_count: 10,
          force_new: false,
        }),
      });
      const json = await res.json();
      if (res.ok && json.testId) {
        if (json.exam) {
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
        return;
      }
      router.push("/dashboard");
    } catch {
      router.push("/dashboard");
    } finally {
      setLaunchingRec(false);
    }
  }

  function handleRetake() {
    stopAudio();
    setAnswers({});
    setResult(null);
    setShowReview(false);
    setActiveSection("grammar");
    setSecondsLeft(payload?.duration_seconds ?? 12 * 60);
    setStage("exam");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
        <Navbar user={user} />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* ================= STAGE 1: INTRO ================= */}
        {stage === "intro" && (
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 sm:p-10 shadow-panel space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-teal/15 px-3.5 py-1 text-xs font-bold text-brand-teal">
                <Compass className="h-3.5 w-3.5" />
                {isUz
                  ? "Rasmiy CEFR & IELTS Daraja Aniqlash Testi"
                  : "Official CEFR & IELTS Placement Test"}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-950 dark:text-slate-50">
                  {isUz
                    ? "Ingliz tili darajangizni 10 daqiqada aniq bilib oling"
                    : "Discover Your Exact CEFR & IELTS Level in 10 Minutes"}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-navy-600 dark:text-navy-400 leading-relaxed">
                  {isUz
                    ? "20 ta bosqichma-bosqich qiyinlashuvchi (A2 → C1) savol orqali Grammar, Reading va Listening bo‘yicha aniq CEFR darajangiz, taxminiy IELTS ballingiz va eng zaif yo‘nalishingiz aniqlanadi."
                    : "20 progressive questions (A2 → C1) across Grammar, Reading, and Listening pinpoint your exact CEFR level, estimated IELTS Band, and weakest skill."}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950/60 p-4">
                  <div className="flex items-center gap-2 text-brand-blue dark:text-brand-teal font-bold text-sm">
                    <FileText className="h-4 w-4" />
                    {isUz ? "1. Grammar & Vocab" : "1. Grammar & Vocab"}
                  </div>
                  <p className="mt-1 text-xs text-navy-600 dark:text-navy-400">
                    {isUz
                      ? "10 ta savol (A2, B1, B2, C1 bosqichma-bosqich)"
                      : "10 questions (A2 → B1 → B2 → C1 progression)"}
                  </p>
                </div>

                <div className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950/60 p-4">
                  <div className="flex items-center gap-2 text-brand-blue dark:text-brand-teal font-bold text-sm">
                    <BookOpen className="h-4 w-4" />
                    {isUz ? "2. Mini Reading" : "2. Mini Reading"}
                  </div>
                  <p className="mt-1 text-xs text-navy-600 dark:text-navy-400">
                    {isUz
                      ? "5 ta akademik tushunish savoli (B1–C1)"
                      : "5 academic comprehension questions (B1–C1)"}
                  </p>
                </div>

                <div className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950/60 p-4">
                  <div className="flex items-center gap-2 text-brand-blue dark:text-brand-teal font-bold text-sm">
                    <Headphones className="h-4 w-4" />
                    {isUz ? "3. Mini Listening" : "3. Mini Listening"}
                  </div>
                  <p className="mt-1 text-xs text-navy-600 dark:text-navy-400">
                    {isUz
                      ? "5 ta audio podkast savoli (A2–C1)"
                      : "5 spoken academic podcast questions (A2–C1)"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-navy-600 dark:text-navy-400 border-t border-navy-400/30 dark:border-navy-800 pt-5">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-brand-amber" />
                  {isUz ? "12 daqiqa taymer" : "12-minute timer"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-brand-emerald" />
                  {isUz
                    ? "100% bepul • AI limit sarflamaydi"
                    : "100% free • Uses 0 AI quota"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-brand-blue" />
                  {isUz
                    ? "Profilga avtomatik saqlanadi"
                    : "Auto-saved to your profile"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStage("exam")}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
                >
                  {isUz ? "Darajani aniqlashni boshlash" : "Start Placement Test"}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href={user ? "/dashboard" : "/"}
                  className="inline-flex items-center gap-2 rounded-xl border border-navy-400/50 dark:border-navy-800 px-5 py-3.5 text-sm font-semibold text-navy-700 dark:text-navy-300 hover:bg-navy-200/60 dark:hover:bg-navy-800 transition-colors"
                >
                  {isUz ? "Ortga qaytish" : "Back"}
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ================= STAGE 2: ACTIVE EXAM ================= */}
        {stage === "exam" && payload && (
          <div className="space-y-5">
            {/* Sticky Exam Control Bar */}
            <div className="sticky top-16 z-30 rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white/95 dark:bg-navy-900/95 backdrop-blur-md p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Section Switcher */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {
                        key: "grammar" as const,
                        label: isUz ? "1. Grammar (10)" : "1. Grammar (10)",
                        icon: FileText,
                      },
                      {
                        key: "reading" as const,
                        label: isUz ? "2. Reading (5)" : "2. Reading (5)",
                        icon: BookOpen,
                      },
                      {
                        key: "listening" as const,
                        label: isUz ? "3. Listening (5)" : "3. Listening (5)",
                        icon: Headphones,
                      },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activeSection === tab.key;
                    const secDone = payload.questions
                      .filter((q) => q.section === tab.key)
                      .every((q) => answers[String(q.id)] !== undefined);
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          if (tab.key !== "listening") stopAudio();
                          setActiveSection(tab.key);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                          active
                            ? "bg-brand-blue text-white"
                            : "bg-navy-200/70 dark:bg-navy-800 text-navy-700 dark:text-navy-300 hover:bg-navy-300/70 dark:hover:bg-navy-700"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {tab.label}
                        {secDone && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-brand-emerald" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Timer + Progress + Submit */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold tabular-nums text-navy-600 dark:text-navy-400">
                    {answeredCount}/{totalCount}
                  </span>
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold tabular-nums ${
                      secondsLeft < 180
                        ? "bg-brand-red/15 text-brand-red"
                        : "bg-navy-200/80 dark:bg-navy-800 text-navy-950 dark:text-slate-100"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {formatTime(secondsLeft)}
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-emerald px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60 transition-colors"
                  >
                    {submitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    {isUz ? "Yakunlash" : "Finish Test"}
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-navy-200 dark:bg-navy-800">
                <div
                  className="h-full rounded-full bg-brand-teal transition-all"
                  style={{
                    width: `${Math.round((answeredCount / totalCount) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl border border-brand-red/40 bg-brand-red/10 p-3.5 text-sm font-medium text-brand-red">
                {submitError}
              </div>
            )}

            {/* SECTION CONTENT */}
            {activeSection === "grammar" && (
              <div className="mx-auto max-w-3xl space-y-4">
                {sectionQuestions.map((q) => (
                  <PlacementQuestionCard
                    key={q.id}
                    question={q}
                    selected={answers[String(q.id)]}
                    onSelect={(idx) =>
                      setAnswers((prev) => ({ ...prev, [String(q.id)]: idx }))
                    }
                  />
                ))}
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection("reading");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    {isUz
                      ? "Keyingi bo‘lim: Reading"
                      : "Next Section: Reading"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {activeSection === "reading" && (
              <div className="grid gap-5 lg:grid-cols-2">
                {/* Left Reading Passage */}
                <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-sm lg:sticky lg:top-40 lg:max-h-[72vh] lg:overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-navy-400/30 dark:border-navy-800 pb-3 mb-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                        {isUz ? "Akademik Matn" : "Academic Passage"}
                      </span>
                      <h2 className="text-base font-extrabold text-navy-950 dark:text-slate-50">
                        {payload.reading.title}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setFontSize((f) => Math.max(14, f - 1))}
                        className="rounded-lg border border-navy-400/40 dark:border-navy-800 p-1.5 text-navy-600 dark:text-navy-400 hover:bg-navy-200 dark:hover:bg-navy-800"
                        aria-label="Decrease font size"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFontSize((f) => Math.min(22, f + 1))}
                        className="rounded-lg border border-navy-400/40 dark:border-navy-800 p-1.5 text-navy-600 dark:text-navy-400 hover:bg-navy-200 dark:hover:bg-navy-800"
                        aria-label="Increase font size"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div
                    className="space-y-4 text-navy-900 dark:text-slate-200 leading-relaxed"
                    style={{ fontSize: `${fontSize}px`, lineHeight: 1.75 }}
                  >
                    {payload.reading.passage
                      .split("\n\n")
                      .map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                  </div>
                </div>

                {/* Right Reading Questions */}
                <div className="space-y-4">
                  {sectionQuestions.map((q) => (
                    <PlacementQuestionCard
                      key={q.id}
                      question={q}
                      selected={answers[String(q.id)]}
                      onSelect={(idx) =>
                        setAnswers((prev) => ({ ...prev, [String(q.id)]: idx }))
                      }
                    />
                  ))}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSection("listening");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      {isUz
                        ? "Keyingi bo‘lim: Listening"
                        : "Next Section: Listening"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeSection === "listening" && (
              <div className="grid gap-5 lg:grid-cols-2">
                {/* Left Audio Player */}
                <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-sm lg:sticky lg:top-40 self-start space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-teal/15 text-brand-teal">
                      <Volume2 className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                        {isUz ? "Mini Listening Audio" : "Mini Listening Audio"}
                      </span>
                      <h2 className="text-base font-extrabold text-navy-950 dark:text-slate-50">
                        {payload.listening.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-xs text-navy-600 dark:text-navy-400 leading-relaxed">
                    {isUz
                      ? "Play tugmasini bosing va podkastni diqqat bilan tinglab, o‘ng tomondagi 5 ta savolga javob bering. Tezlikni 0.85x–1.15x oralig‘ida sozlashingiz mumkin."
                      : "Press Play and listen carefully to the podcast while answering the 5 questions on the right. Adjust speed between 0.85x and 1.15x if needed."}
                  </p>

                  {speechSupported ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={playOrToggleAudio}
                          className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
                        >
                          {isSpeaking && !isPaused ? (
                            <>
                              <Pause className="h-4 w-4" />
                              {isUz ? "Pauza" : "Pause"}
                            </>
                          ) : (
                            <>
                              <Play className="h-4 w-4" />
                              {isPaused
                                ? isUz
                                  ? "Davom ettirish"
                                  : "Resume"
                                : isUz
                                ? "Audioni tinglash"
                                : "Play Audio"}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={restartAudio}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-navy-400/50 dark:border-navy-800 px-3.5 py-3 text-xs font-bold text-navy-700 dark:text-navy-300 hover:bg-navy-200 dark:hover:bg-navy-800"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          {isUz ? "Boshidan" : "Restart"}
                        </button>
                      </div>

                      {/* Speed pills */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-navy-600 dark:text-navy-400">
                          {isUz ? "Tezlik:" : "Speed:"}
                        </span>
                        {[0.85, 1.0, 1.15].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => handleChangeRate(r)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
                              speechRate === r
                                ? "bg-brand-teal text-white"
                                : "bg-navy-200/70 dark:bg-navy-800 text-navy-700 dark:text-navy-300"
                            }`}
                          >
                            {r}x
                          </button>
                        ))}
                      </div>

                      {isSpeaking && !isPaused && (
                        <div className="flex items-center gap-2 rounded-xl bg-brand-teal/10 px-3.5 py-2 text-xs font-semibold text-brand-teal">
                          <span className="h-2 w-2 rounded-full bg-brand-teal animate-pulse" />
                          {isUz
                            ? "Audio ijro etilmoqda..."
                            : "Playing audio track..."}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-brand-amber/10 p-3 text-xs text-brand-amber font-medium">
                      {isUz
                        ? "Brauzeringizda ovozli ijro qo‘llab-quvvatlanmadi. Quyidagi transkriptdan foydalaning."
                        : "Speech synthesis is unavailable in this browser. Use the transcript fallback below."}
                    </div>
                  )}

                  <div className="border-t border-navy-400/30 dark:border-navy-800 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowTranscriptFallback((v) => !v)}
                      className="text-xs font-semibold text-navy-600 dark:text-navy-400 hover:text-brand-blue dark:hover:text-brand-teal underline"
                    >
                      {showTranscriptFallback
                        ? isUz
                          ? "Transkriptni yashirish"
                          : "Hide transcript"
                        : isUz
                        ? "Audio eshitilmayaptimi? Matnni ochish"
                        : "Can't hear audio? Show transcript"}
                    </button>
                    {showTranscriptFallback && (
                      <div className="mt-3 max-h-60 overflow-y-auto rounded-xl bg-navy-200/50 dark:bg-navy-950 p-3.5 text-xs leading-relaxed text-navy-800 dark:text-slate-300 space-y-2">
                        {payload.listening.transcript
                          .split("\n\n")
                          .map((p, i) => (
                            <p key={i}>{p}</p>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Listening Questions */}
                <div className="space-y-4">
                  {sectionQuestions.map((q) => (
                    <PlacementQuestionCard
                      key={q.id}
                      question={q}
                      selected={answers[String(q.id)]}
                      onSelect={(idx) =>
                        setAnswers((prev) => ({ ...prev, [String(q.id)]: idx }))
                      }
                    />
                  ))}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmit}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-emerald px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Award className="h-4 w-4" />
                      )}
                      {isUz
                        ? "Natijamni va darajamni ko‘rish"
                        : "Submit & Get My CEFR Level"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Question Chip Navigator */}
            <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-1.5">
                {payload.questions.map((q) => {
                  const answered = answers[String(q.id)] !== undefined;
                  const inCurrent = q.section === activeSection;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        if (q.section !== "listening") stopAudio();
                        setActiveSection(q.section);
                      }}
                      className={`h-8 w-8 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                        answered
                          ? "bg-brand-blue text-white"
                          : inCurrent
                          ? "border-2 border-brand-teal text-navy-950 dark:text-slate-100"
                          : "bg-navy-200/70 dark:bg-navy-800 text-navy-600 dark:text-navy-400"
                      }`}
                    >
                      {q.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= STAGE 3: RESULT & DIAGNOSIS ================= */}
        {stage === "result" && result && (
          <div className="mx-auto max-w-4xl space-y-6">
            {/* Hero Diagnosis Card */}
            <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 sm:p-8 shadow-panel space-y-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between border-b border-navy-400/30 dark:border-navy-800 pb-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald/15 px-3 py-1 text-xs font-bold text-brand-emerald">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {savedToProfile
                      ? isUz
                        ? "Daraja profilingizga saqlandi"
                        : "Level saved to your profile"
                      : isUz
                      ? "Diagnostika tayyor"
                      : "Diagnosis Complete"}
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-950 dark:text-slate-50">
                    CEFR{" "}
                    <span className="text-brand-blue dark:text-brand-teal">
                      {result.cefrLevel}
                    </span>
                  </h1>
                  <p className="text-sm font-bold text-navy-700 dark:text-navy-300 tabular-nums">
                    {isUz ? "Taxminiy IELTS Band:" : "Estimated IELTS Band:"}{" "}
                    <span className="text-brand-teal">{result.ieltsBand}</span>{" "}
                    • {result.correctCount}/{result.totalQuestions} (
                    {result.accuracyPercent}%)
                  </p>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-1 rounded-2xl bg-navy-200/60 dark:bg-navy-950 px-5 py-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                    {isUz ? "Koeffitsientli ball" : "Weighted Score"}
                  </span>
                  <span className="text-2xl font-extrabold tabular-nums text-navy-950 dark:text-slate-50">
                    {result.weightedScore} / {result.maxWeightedScore}
                  </span>
                  <span className="text-xs font-semibold text-brand-teal tabular-nums">
                    {result.weightedPercent}% mastery
                  </span>
                </div>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-navy-800 dark:text-slate-200">
                {isUz ? result.summaryUz : result.summaryEn}
              </p>

              {/* Section Breakdown */}
              <div className="grid gap-4 sm:grid-cols-3">
                {(
                  [
                    {
                      key: "grammar" as const,
                      label: "Grammar & Vocab",
                      icon: FileText,
                    },
                    {
                      key: "reading" as const,
                      label: "Reading",
                      icon: BookOpen,
                    },
                    {
                      key: "listening" as const,
                      label: "Listening",
                      icon: Headphones,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const stat = result.sectionBreakdown[item.key];
                  return (
                    <div
                      key={item.key}
                      className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950/60 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-navy-700 dark:text-navy-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="h-4 w-4 text-brand-blue dark:text-brand-teal" />
                          {item.label}
                        </span>
                        <span className="tabular-nums">{stat.percent}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-navy-300/60 dark:bg-navy-800">
                        <div
                          className={`h-full rounded-full ${
                            stat.percent >= 70
                              ? "bg-brand-emerald"
                              : stat.percent >= 45
                              ? "bg-brand-amber"
                              : "bg-brand-red"
                          }`}
                          style={{ width: `${stat.percent}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-navy-600 dark:text-navy-400 tabular-nums">
                        {stat.correct} / {stat.total}{" "}
                        {isUz ? "to‘g‘ri" : "correct"}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Level Mastery Grid */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-3">
                  {isUz
                    ? "Darajalar bo‘yicha o‘zlashtirish"
                    : "Mastery by CEFR Tier"}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(["A2", "B1", "B2", "C1"] as const).map((lvl) => {
                    const m = result.levelMastery[lvl];
                    return (
                      <div
                        key={lvl}
                        className="rounded-xl border border-navy-400/40 dark:border-navy-800 p-3 text-center"
                      >
                        <p className="text-xs font-extrabold text-navy-600 dark:text-navy-400">
                          CEFR {lvl}
                        </p>
                        <p className="mt-1 text-xl font-extrabold tabular-nums text-navy-950 dark:text-slate-50">
                          {m.percent}%
                        </p>
                        <p className="text-[11px] text-navy-600 dark:text-navy-400 tabular-nums">
                          {m.correct}/{m.total}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommended Next Step CTA */}
              <div className="rounded-2xl border border-brand-teal/40 bg-brand-teal/10 p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                    {isUz ? "Shaxsiy Tavsiya" : "Recommended Next Step"}
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy-950 dark:text-slate-50">
                    {isUz
                      ? `Sizga hozir CEFR ${result.recommendedExamLevel} — ${result.recommendedSkill} bo‘limidan mashq qilish tavsiya etiladi.`
                      : `Start practicing CEFR ${result.recommendedExamLevel} — ${result.recommendedSkill} to boost your weakest area.`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={launchingRec}
                  onClick={handleLaunchRecommendedExam}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
                >
                  {launchingRec ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {isUz
                    ? `${result.recommendedExamLevel} ${result.recommendedSkill} boshlash`
                    : `Start ${result.recommendedExamLevel} ${result.recommendedSkill}`}
                </button>
              </div>

              {/* Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowReview((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-navy-400/50 dark:border-navy-800 px-4 py-2.5 text-xs font-bold text-navy-800 dark:text-slate-200 hover:bg-navy-200/70 dark:hover:bg-navy-800"
                >
                  {showReview ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                  {showReview
                    ? isUz
                      ? "Xatolar tahlilini yopish"
                      : "Hide Detailed Review"
                    : isUz
                    ? "Barcha 20 ta savol tahlilini ko‘rish"
                    : "View All 20 Question Explanations"}
                </button>

                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-navy-400/50 dark:border-navy-800 px-4 py-2.5 text-xs font-bold text-navy-700 dark:text-navy-300 hover:bg-navy-200/70 dark:hover:bg-navy-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isUz ? "Qayta topshirish" : "Retake Test"}
                </button>

                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-blue dark:text-brand-teal hover:underline"
                >
                  {isUz ? "Dashboard’ga qaytish →" : "Go to Dashboard →"}
                </Link>
              </div>
            </div>

            {/* Detailed Answer Review */}
            {showReview && (
              <div className="space-y-3">
                {result.review.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-5 bg-white dark:bg-navy-900 ${
                      item.isCorrect
                        ? "border-brand-emerald/40"
                        : "border-brand-red/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="rounded-md bg-navy-200 dark:bg-navy-800 px-2 py-0.5 text-navy-800 dark:text-slate-200">
                            #{item.id} • {item.difficulty}
                          </span>
                          <span className="uppercase text-navy-600 dark:text-navy-400">
                            {item.section}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-navy-950 dark:text-slate-50">
                          {item.prompt}
                        </p>
                      </div>
                      {item.isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-emerald" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-brand-red" />
                      )}
                    </div>

                    <div className="mt-3 grid gap-1.5 text-xs">
                      <p className="text-brand-emerald font-semibold">
                        {isUz ? "To‘g‘ri javob:" : "Correct Answer:"}{" "}
                        {item.options[item.correctOptionIndex]}
                      </p>
                      {!item.isCorrect && (
                        <p className="text-brand-red font-semibold">
                          {isUz ? "Sizning javobingiz:" : "Your Answer:"}{" "}
                          {item.userOptionIndex !== null
                            ? item.options[item.userOptionIndex]
                            : isUz
                            ? "Belgilangan emas"
                            : "Unanswered"}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 rounded-xl bg-highlight-yellow/35 dark:bg-highlight-yellow/15 px-3.5 py-2.5 text-xs text-navy-950 dark:text-slate-200 space-y-1">
                      <p className="font-semibold">
                        “{item.evidence_quote}”
                      </p>
                      <p className="text-navy-700 dark:text-navy-300">
                        {isUz ? item.explanation_uz : item.explanation_en}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function PlacementQuestionCard({
  question,
  selected,
  onSelect,
}: {
  question: ClientPlacementQuestion;
  selected: number | undefined;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm space-y-3.5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-bold text-navy-950 dark:text-slate-50 leading-snug">
          <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-brand-blue/15 text-xs font-extrabold text-brand-blue dark:text-brand-teal tabular-nums">
            {question.id}
          </span>
          {question.prompt}
        </p>
        <span className="shrink-0 rounded-md bg-navy-200 dark:bg-navy-800 px-2 py-0.5 text-[10px] font-extrabold text-navy-700 dark:text-navy-300">
          {question.difficulty}
        </span>
      </div>

      <div className="grid gap-2">
        {question.options.map((opt, idx) => {
          const isSelected = selected === idx;
          const letter = String.fromCharCode(65 + idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(idx)}
              className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                isSelected
                  ? "border-brand-blue bg-brand-blue/10 font-semibold text-navy-950 dark:text-slate-50"
                  : "border-navy-400/40 dark:border-navy-800 hover:bg-navy-200/50 dark:hover:bg-navy-800/70 text-navy-800 dark:text-slate-200"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  isSelected
                    ? "bg-brand-blue text-white"
                    : "bg-navy-200 dark:bg-navy-800 text-navy-700 dark:text-navy-300"
                }`}
              >
                {letter}
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
