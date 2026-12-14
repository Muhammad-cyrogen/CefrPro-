"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Clock,
  Flag,
  AlertTriangle,
  Sun,
  Moon,
  CheckCircle2,
  Loader2,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  ShieldAlert,
  BookOpen,
  ListChecks,
  Send,
  X,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import type { ClientExamPayload } from "@/types";

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function ExamPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const testId = params.id;

  const [exam, setExam] = useState<ClientExamPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [activeQuestion, setActiveQuestion] = useState<number>(1);
  const [fontSize, setFontSize] = useState<number>(17);
  const [mobileTab, setMobileTab] = useState<"passage" | "questions">("passage");

  const [secondsLeft, setSecondsLeft] = useState<number>(15 * 60);
  const [initialDuration, setInitialDuration] = useState<number>(15 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);

  // Report modal state
  const [reportQuestionId, setReportQuestionId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  // Listening Player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [realExamAudioMode, setRealExamAudioMode] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<0.8 | 1 | 1.2>(1);
  const [activePart, setActivePart] = useState<number>(1);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechProgress, setSpeechProgress] = useState(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const speechSentencesRef = useRef<string[]>([]);
  const speechIndexRef = useRef<number>(0);

  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Load exam payload (anti-cheat: stripped of answers)
  useEffect(() => {
    let mounted = true;
    fetch(`/api/tests/${encodeURIComponent(testId)}`)
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return null;
        }
        const json = await res.json();
        if (!res.ok) {
          const cached = sessionStorage.getItem(`cefrpro-exam-${testId}`);
          if (cached) {
            return JSON.parse(cached) as ClientExamPayload;
          }
          throw new Error(json.error || "Failed to load exam");
        }
        return json.exam as ClientExamPayload;
      })
      .then((loaded) => {
        if (!mounted || !loaded) return;
        setExam(loaded);
        setInitialDuration(loaded.duration_seconds);

        // Authoritative server-side timer + merge server/local draft answers
        let mergedAnswers: Record<string, string> = {
          ...(loaded.attempt?.draft_answers ?? {}),
        };
        let initialSeconds =
          typeof loaded.attempt?.remaining_seconds === "number"
            ? loaded.attempt.remaining_seconds
            : loaded.duration_seconds;

        try {
          const draftRaw = localStorage.getItem(`cefrpro-draft-${loaded.id}`);
          if (draftRaw) {
            const draft = JSON.parse(draftRaw) as {
              answers?: Record<string, string>;
              flagged?: Record<number, boolean>;
              secondsLeft?: number;
            };
            if (draft.answers) {
              mergedAnswers = { ...mergedAnswers, ...draft.answers };
            }
            if (draft.flagged) setFlagged(draft.flagged);
            // Never allow localStorage to grant MORE time than the server attempt allows
            if (
              typeof draft.secondsLeft === "number" &&
              draft.secondsLeft > 0
            ) {
              initialSeconds = Math.min(initialSeconds, draft.secondsLeft);
            }
          }
        } catch {
          // ignore storage errors
        }

        setAnswers(mergedAnswers);
        setSecondsLeft(initialSeconds);

        if (loaded.skill === "Listening") {
          speechSentencesRef.current = loaded.passage_or_transcript
            .split(/(?<=[.!?])\s+/)
            .map((s) => s.trim())
            .filter((s) => s.length > 0 && !s.startsWith("["));
        }

        setLoading(false);
      })
      .catch((err: Error) => {
        if (mounted) {
          setLoadError(err.message);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [testId, router]);

  // Persist draft answers to localStorage + debounced server sync
  useEffect(() => {
    if (!exam || submitting) return;
    try {
      localStorage.setItem(
        `cefrpro-draft-${exam.id}`,
        JSON.stringify({ answers, flagged, secondsLeft })
      );
    } catch {
      // ignore storage quota
    }
  }, [exam, answers, flagged, secondsLeft, submitting]);

  useEffect(() => {
    if (!exam || submitting || Object.keys(answers).length === 0) return;
    const timer = window.setTimeout(() => {
      fetch(`/api/tests/${encodeURIComponent(exam.id)}/attempt`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft_answers: answers }),
      }).catch(() => {});
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [exam, answers, submitting]);

  const handleSubmitExam = useCallback(async () => {
    if (!exam || submitting) return;
    setSubmitting(true);
    setShowFinishModal(false);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const timeSpent = Math.max(0, initialDuration - secondsLeft);

    try {
      const res = await fetch(`/api/tests/${encodeURIComponent(exam.id)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          time_spent_seconds: timeSpent,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitting(false);
        return;
      }
      if (json.review) {
        try {
          sessionStorage.setItem(
            `cefrpro-review-${exam.id}`,
            JSON.stringify(json.review)
          );
        } catch {
          // ignore storage quota
        }
      }
      localStorage.removeItem(`cefrpro-draft-${exam.id}`);
      router.replace(`/exam/${encodeURIComponent(exam.id)}/result`);
    } catch {
      setSubmitting(false);
    }
  }, [exam, submitting, initialDuration, secondsLeft, answers, router]);

  // Countdown Timer
  useEffect(() => {
    if (loading || !exam || submitting) return;
    if (secondsLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loading, exam, submitting, secondsLeft, handleSubmitExam]);

  // SpeechSynthesis Listening Engine (fallback when audio_url MP3 is not attached)
  const speakFromIndex = useCallback(
    (startIdx: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const sentences = speechSentencesRef.current;
      if (startIdx >= sentences.length) {
        setIsPlaying(false);
        setHasPlayedOnce(true);
        setSpeechProgress(100);
        return;
      }

      window.speechSynthesis.cancel();
      speechIndexRef.current = startIdx;
      const utterance = new SpeechSynthesisUtterance(sentences[startIdx]);
      utterance.lang = "en-GB";
      utterance.rate = realExamAudioMode ? 1.0 : playbackRate;

      utterance.onend = () => {
        const nextIdx = startIdx + 1;
        setSpeechProgress(Math.round((nextIdx / sentences.length) * 100));
        if (nextIdx < sentences.length) {
          speakFromIndex(nextIdx);
        } else {
          setIsPlaying(false);
          setHasPlayedOnce(true);
        }
      };

      utterance.onerror = () => {
        setIsPlaying(false);
      };

      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    },
    [playbackRate, realExamAudioMode]
  );

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = realExamAudioMode ? 1 : playbackRate;
    }
  }, [playbackRate, realExamAudioMode]);

  function toggleAudioPlayback() {
    if (!exam) return;
    if (realExamAudioMode && hasPlayedOnce) return;

    if (exam.audio_url && audioRef.current) {
      if (isPlaying) {
        if (realExamAudioMode) return; // cannot pause in strict real exam mode
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    // Web Speech API fallback
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isPlaying) {
      if (realExamAudioMode) return;
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      const startFrom =
        speechIndexRef.current >= speechSentencesRef.current.length
          ? 0
          : speechIndexRef.current;
      speakFromIndex(startFrom);
    }
  }

  function skipAudio(deltaSeconds: number) {
    if (realExamAudioMode) return;
    if (exam?.audio_url && audioRef.current) {
      audioRef.current.currentTime = Math.max(
        0,
        Math.min(
          audioRef.current.duration || 0,
          audioRef.current.currentTime + deltaSeconds
        )
      );
      return;
    }
    const step = deltaSeconds > 0 ? 1 : -1;
    const nextIdx = Math.max(
      0,
      Math.min(
        speechSentencesRef.current.length - 1,
        speechIndexRef.current + step
      )
    );
    speechIndexRef.current = nextIdx;
    setSpeechProgress(
      Math.round((nextIdx / Math.max(1, speechSentencesRef.current.length)) * 100)
    );
    if (isPlaying) {
      speakFromIndex(nextIdx);
    }
  }

  function scrollToQuestion(qId: number) {
    setActiveQuestion(qId);
    setMobileTab("questions");
    window.setTimeout(() => {
      questionRefs.current[qId]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 50);
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!exam || reportQuestionId === null) return;
    setReportStatus("Sending...");
    try {
      const res = await fetch(`/api/tests/${encodeURIComponent(exam.id)}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_index: reportQuestionId,
          reason: reportReason || "Incorrect or ambiguous AI question",
        }),
      });
      if (res.ok) {
        setReportStatus("Reported to admin! Thank you.");
        setTimeout(() => {
          setReportQuestionId(null);
          setReportReason("");
          setReportStatus(null);
        }, 1200);
      } else {
        setReportStatus("Could not send report.");
      }
    } catch {
      setReportStatus("Network error.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-200 dark:bg-navy-950">
        <div className="flex items-center gap-3 text-sm font-bold text-navy-600 dark:text-navy-400">
          <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
          Loading exam environment...
        </div>
      </div>
    );
  }

  if (loadError || !exam) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-navy-200 dark:bg-navy-950 p-6 text-center">
        <p className="text-base font-bold text-brand-rose">
          {loadError || "Exam not found."}
        </p>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-bold text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const answeredCount = exam.questions.filter(
    (q) => (answers[String(q.id)] ?? "").trim().length > 0
  ).length;
  const isLowTime = secondsLeft < 5 * 60;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-navy-200 dark:bg-navy-950 text-navy-950 dark:text-slate-100">
      {/* STICKY EXAM HEADER */}
      <header className="shrink-0 border-b border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 sm:px-5 h-15 py-2.5 flex items-center justify-between gap-2 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="shrink-0 rounded-lg bg-brand-blue px-2.5 py-1 text-xs font-extrabold text-white">
            {exam.exam_type} {exam.level}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-extrabold text-navy-950 dark:text-slate-50">
              {exam.skill}: {exam.topic}
            </h1>
            <p className="text-[11px] text-navy-600 dark:text-navy-400 tabular-nums">
              {answeredCount} / {exam.questions.length} answered
            </p>
          </div>
        </div>

        {/* Center Countdown Timer */}
        <div
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-extrabold tabular-nums transition-colors ${
            isLowTime
              ? "border-brand-rose bg-brand-rose/15 text-brand-rose animate-pulse"
              : "border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950 text-navy-950 dark:text-slate-100"
          }`}
        >
          <Clock className="h-4 w-4" />
          {formatTimer(secondsLeft)}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:flex items-center rounded-lg border border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950">
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(14, s - 1))}
              className="px-2.5 py-1.5 text-xs font-bold hover:text-brand-blue"
              title="Decrease reading font size"
            >
              A-
            </button>
            <span className="text-[11px] font-semibold text-navy-600 dark:text-navy-400 tabular-nums px-1">
              {fontSize}
            </span>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(24, s + 1))}
              className="px-2.5 py-1.5 text-xs font-bold hover:text-brand-blue"
              title="Increase reading font size"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950"
            title="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-brand-amber" />
            ) : (
              <Moon className="h-4 w-4 text-navy-900" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowFinishModal(true)}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-emerald px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-600 transition-colors"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span className="hidden xs:inline">Finish</span>
            <span className="hidden md:inline">Test</span>
          </button>
        </div>
      </header>

      {/* MOBILE TAB SWITCHER */}
      <div className="flex lg:hidden shrink-0 border-b border-navy-400/40 dark:border-navy-800 bg-white dark:bg-navy-900">
        <button
          type="button"
          onClick={() => setMobileTab("passage")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold border-b-2 transition-colors ${
            mobileTab === "passage"
              ? "border-brand-blue text-brand-blue dark:border-brand-teal dark:text-brand-teal"
              : "border-transparent text-navy-600 dark:text-navy-400"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          {exam.skill === "Listening" ? "Audio Player" : "Passage"}
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("questions")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold border-b-2 transition-colors ${
            mobileTab === "questions"
              ? "border-brand-blue text-brand-blue dark:border-brand-teal dark:text-brand-teal"
              : "border-transparent text-navy-600 dark:text-navy-400"
          }`}
        >
          <ListChecks className="h-4 w-4" />
          Questions ({answeredCount}/{exam.questions.length})
        </button>
      </div>

      {/* 50/50 SPLIT-SCREEN WORKSPACE */}
      <div className="flex-1 min-h-0 grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-navy-400/40 dark:divide-navy-800 overflow-hidden">
        {/* LEFT PANE: READING PASSAGE OR LISTENING PLAYER */}
        <section
          className={`overflow-y-auto bg-white dark:bg-navy-900 p-5 sm:p-8 ${
            mobileTab === "passage" ? "block" : "hidden lg:block"
          }`}
        >
          {exam.skill === "Listening" ? (
            <div className="max-w-xl mx-auto space-y-6 py-4">
              <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-6 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-teal/15 text-brand-teal">
                      <Volume2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-navy-950 dark:text-slate-50">
                        Listening Audio Track
                      </h2>
                      <p className="text-xs text-navy-600 dark:text-navy-400">
                        {exam.exam_type} {exam.level} • {exam.topic}
                      </p>
                    </div>
                  </div>
                </div>

                {exam.audio_url && (
                  <audio
                    ref={audioRef}
                    src={exam.audio_url}
                    onTimeUpdate={(e) =>
                      setAudioCurrentTime(e.currentTarget.currentTime)
                    }
                    onLoadedMetadata={(e) =>
                      setAudioDuration(e.currentTarget.duration)
                    }
                    onEnded={() => {
                      setIsPlaying(false);
                      setHasPlayedOnce(true);
                    }}
                  />
                )}

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-400/30 dark:bg-navy-800">
                    <div
                      className="h-full rounded-full bg-brand-teal transition-all duration-300"
                      style={{
                        width: `${
                          exam.audio_url && audioDuration > 0
                            ? Math.round((audioCurrentTime / audioDuration) * 100)
                            : speechProgress
                        }%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-semibold tabular-nums text-navy-600 dark:text-navy-400">
                    <span>
                      {isPlaying
                        ? "Playing audio..."
                        : hasPlayedOnce && realExamAudioMode
                        ? "Completed (1-time real exam limit)"
                        : "Ready to play"}
                    </span>
                    <span>
                      {exam.audio_url && audioDuration > 0
                        ? `${formatTimer(Math.floor(audioCurrentTime))} / ${formatTimer(Math.floor(audioDuration))}`
                        : `${speechProgress}%`}
                    </span>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={realExamAudioMode}
                    onClick={() => skipAudio(-10)}
                    className="flex items-center gap-1 rounded-xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-3.5 py-2.5 text-xs font-bold disabled:opacity-35 hover:border-brand-teal transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                    -10s
                  </button>

                  <button
                    type="button"
                    disabled={realExamAudioMode && hasPlayedOnce}
                    onClick={toggleAudioPlayback}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white shadow-panel hover:bg-blue-700 disabled:opacity-40 transition-all"
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6" />
                    ) : (
                      <Play className="h-6 w-6 ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={realExamAudioMode}
                    onClick={() => skipAudio(10)}
                    className="flex items-center gap-1 rounded-xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-3.5 py-2.5 text-xs font-bold disabled:opacity-35 hover:border-brand-teal transition-colors"
                  >
                    +10s
                    <RotateCw className="h-4 w-4" />
                  </button>
                </div>

                {/* Playback Speed (Practice Mode) */}
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mr-1">
                    Speed:
                  </span>
                  {([0.8, 1, 1.2] as const).map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      disabled={realExamAudioMode}
                      onClick={() => setPlaybackRate(rate)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums border transition-colors disabled:opacity-40 ${
                        (realExamAudioMode ? 1 : playbackRate) === rate
                          ? "border-brand-teal bg-brand-teal text-white"
                          : "border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 text-navy-950 dark:text-navy-200"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>

                {/* Real Exam Mode Toggle */}
                <div className="flex items-center justify-between rounded-xl border border-navy-400/40 dark:border-navy-800 bg-white dark:bg-navy-900 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert className="h-4 w-4 text-brand-amber shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-navy-950 dark:text-slate-100">
                        1-Time Real Exam Mode
                      </p>
                      <p className="text-[11px] text-navy-600 dark:text-navy-400">
                        Locks rewind/pause — audio plays strictly once
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={realExamAudioMode}
                    onClick={() => setRealExamAudioMode((v) => !v)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      realExamAudioMode
                        ? "bg-brand-amber"
                        : "bg-navy-400/50 dark:bg-navy-800"
                    }`}
                  >
                    <span
                      className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                        realExamAudioMode ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950/50 p-4 text-xs leading-relaxed text-navy-600 dark:text-navy-400">
                <strong className="text-navy-950 dark:text-slate-200">
                  Listening Exam Tip:
                </strong>{" "}
                Read through questions 1–{exam.questions.length} on the right
                before pressing Play. The full transcript and verbatim AI
                evidence highlights will unlock automatically on your Smart
                Review page after submission.
              </div>
            </div>
          ) : (
            <article className="mx-auto max-w-2xl space-y-5 pb-12">
              <div className="flex items-center justify-between border-b border-navy-400/30 dark:border-navy-800 pb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-brand-blue dark:text-brand-teal">
                  {exam.skill === "Grammar"
                    ? "Grammar & Vocabulary Reference"
                    : "Reading Passage"}
                </span>
                <span className="text-xs font-semibold text-navy-600 dark:text-navy-400">
                  {exam.topic}
                </span>
              </div>

              {(() => {
                const rawParts = exam.passage_or_transcript
                  .split(/===\s*PART\s+\d+\s*===/i)
                  .map((s) => s.trim())
                  .filter(Boolean);
                const hasMultiParts = rawParts.length > 1;
                const visibleText = hasMultiParts
                  ? rawParts[Math.min(activePart - 1, rawParts.length - 1)]
                  : exam.passage_or_transcript;

                return (
                  <>
                    {hasMultiParts && (
                      <div className="flex items-center gap-2 pb-1">
                        {rawParts.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActivePart(idx + 1)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors ${
                              activePart === idx + 1
                                ? "border-brand-blue bg-brand-blue text-white"
                                : "border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950 text-navy-950 dark:text-navy-200"
                            }`}
                          >
                            Part {idx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                    <div
                      style={{ fontSize: `${fontSize}px`, lineHeight: 1.75 }}
                      className="space-y-5 text-navy-950 dark:text-slate-100 selection:bg-brand-highlight selection:text-navy-950"
                    >
                      {visibleText.split(/\n\s*\n/).map((paragraph, idx) => (
                        <p
                          key={idx}
                          className={
                            idx === 0 && paragraph.length < 110
                              ? "text-xl font-extrabold tracking-tight text-navy-950 dark:text-white"
                              : ""
                          }
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </>
                );
              })()}
            </article>
          )}
        </section>

        {/* RIGHT PANE: NUMBERED QUESTIONS */}
        <section
          className={`overflow-y-auto bg-navy-200/50 dark:bg-navy-950 p-4 sm:p-6 space-y-4 pb-16 ${
            mobileTab === "questions" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mx-auto max-w-2xl space-y-4">
            {exam.questions.map((q) => {
              const currentVal = answers[String(q.id)] ?? "";
              const isFlagged = Boolean(flagged[q.id]);
              const isActive = activeQuestion === q.id;

              return (
                <div
                  key={q.id}
                  ref={(el) => {
                    questionRefs.current[q.id] = el;
                  }}
                  onClick={() => setActiveQuestion(q.id)}
                  className={`rounded-2xl border p-5 transition-all bg-white dark:bg-navy-900 ${
                    isActive
                      ? "border-brand-blue dark:border-brand-teal ring-2 ring-brand-blue/20 dark:ring-brand-teal/20"
                      : "border-navy-400/50 dark:border-navy-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-blue/15 text-xs font-extrabold tabular-nums text-brand-blue dark:text-brand-teal">
                        {q.id}
                      </span>
                      <span className="rounded-md bg-navy-200/70 dark:bg-navy-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                        {q.type === "tfng"
                          ? "True / False / Not Given"
                          : q.type === "gap_fill"
                          ? "Gap Filling"
                          : q.type === "matching"
                          ? "Matching Headings"
                          : q.type === "multi_select"
                          ? "Choose TWO"
                          : "Multiple Choice"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFlagged((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }));
                        }}
                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          isFlagged
                            ? "bg-brand-amber/20 text-brand-amber"
                            : "text-navy-600 dark:text-navy-400 hover:bg-navy-200/60 dark:hover:bg-navy-800"
                        }`}
                        title="Flag question for review"
                      >
                        <Flag className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">
                          {isFlagged ? "Flagged" : "Flag"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setReportQuestionId(q.id);
                          setReportReason("");
                          setReportStatus(null);
                        }}
                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-navy-600 dark:text-navy-400 hover:text-brand-rose hover:bg-brand-rose/10 transition-colors"
                        title="Report bad AI question"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm sm:text-[15px] font-semibold leading-relaxed text-navy-950 dark:text-slate-100 mb-4">
                    {q.prompt}
                  </p>

                  {q.type === "gap_fill" ? (
                    <input
                      type="text"
                      value={currentVal}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [String(q.id)]: e.target.value,
                        }))
                      }
                      placeholder="Type your exact answer here..."
                      className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-4 py-3 text-sm font-semibold text-navy-950 dark:text-slate-100 placeholder:text-navy-600/70 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                    />
                  ) : q.type === "multi_select" ? (
                    <div className="space-y-2">
                      {q.options.map((opt, idx) => {
                        const chosenList = currentVal
                          ? currentVal
                              .split(",")
                              .map((s) => Number(s.trim()))
                              .filter((n) => !Number.isNaN(n))
                          : [];
                        const selected = chosenList.includes(idx);
                        const letter = String.fromCharCode(65 + idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              let next: number[];
                              if (selected) {
                                next = chosenList.filter((n) => n !== idx);
                              } else {
                                next = [...chosenList, idx].slice(-2);
                              }
                              next.sort((a, b) => a - b);
                              setAnswers((prev) => ({
                                ...prev,
                                [String(q.id)]: next.join(","),
                              }));
                            }}
                            className={`w-full flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all ${
                              selected
                                ? "border-brand-teal bg-brand-teal/15 text-navy-950 dark:text-white font-semibold"
                                : "border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950/60 text-navy-950 dark:text-navy-200 hover:border-brand-teal/60"
                            }`}
                          >
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${
                                selected
                                  ? "bg-brand-teal text-white"
                                  : "bg-navy-200 dark:bg-navy-800 text-navy-600 dark:text-navy-400"
                              }`}
                            >
                              {letter}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {q.options.map((opt, idx) => {
                        const selected = currentVal === String(idx);
                        const letter =
                          q.type === "tfng"
                            ? ["T", "F", "NG"][idx] ?? String(idx + 1)
                            : String.fromCharCode(65 + idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [String(q.id)]: String(idx),
                              }))
                            }
                            className={`w-full flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all ${
                              selected
                                ? "border-brand-blue bg-brand-blue/12 dark:bg-brand-blue/20 text-navy-950 dark:text-white font-semibold"
                                : "border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950/60 text-navy-950 dark:text-navy-200 hover:border-brand-blue/60"
                            }`}
                          >
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${
                                selected
                                  ? "bg-brand-blue text-white"
                                  : "bg-navy-200 dark:bg-navy-800 text-navy-600 dark:text-navy-400"
                              }`}
                            >
                              {letter}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* BOTTOM QUESTION NAVIGATOR BAR */}
      <footer className="shrink-0 border-t border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 sm:px-6 py-2.5">
        <div className="mx-auto max-w-7xl flex items-center gap-2 overflow-x-auto pb-0.5">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mr-1 hidden sm:inline">
            Questions:
          </span>
          {exam.questions.map((q) => {
            const isAnswered = (answers[String(q.id)] ?? "").trim().length > 0;
            const isFlagged = Boolean(flagged[q.id]);
            const isActive = activeQuestion === q.id;

            let style =
              "border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950 text-navy-950 dark:text-navy-200";
            if (isFlagged) {
              style = "border-brand-amber bg-brand-amber text-navy-950";
            } else if (isAnswered) {
              style = "border-brand-blue bg-brand-blue text-white";
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => scrollToQuestion(q.id)}
                className={`h-8 w-8 shrink-0 rounded-lg border text-xs font-extrabold tabular-nums transition-all ${style} ${
                  isActive ? "ring-2 ring-brand-teal ring-offset-1 dark:ring-offset-navy-900" : ""
                }`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </footer>

      {/* FINISH CONFIRMATION MODAL */}
      {showFinishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-panel space-y-4">
            <h3 className="text-lg font-extrabold text-navy-950 dark:text-slate-50">
              Submit Your Exam?
            </h3>
            <p className="text-sm text-navy-600 dark:text-navy-400">
              You have answered{" "}
              <strong className="text-navy-950 dark:text-slate-100 tabular-nums">
                {answeredCount} of {exam.questions.length}
              </strong>{" "}
              questions with{" "}
              <strong className="text-navy-950 dark:text-slate-100 tabular-nums">
                {formatTimer(secondsLeft)}
              </strong>{" "}
              remaining.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowFinishModal(false)}
                className="rounded-xl border border-navy-400/60 dark:border-navy-800 px-4 py-2.5 text-sm font-bold text-navy-950 dark:text-navy-200"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-emerald px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit & Grade Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REPORT QUESTION MODAL */}
      {reportQuestionId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-panel space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-navy-950 dark:text-slate-50 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-brand-rose" />
                Report Question #{reportQuestionId}
              </h3>
              <button
                type="button"
                onClick={() => setReportQuestionId(null)}
                className="text-navy-600 dark:text-navy-400 hover:text-navy-950 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submitReport} className="space-y-3">
              <textarea
                rows={3}
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Explain what seems wrong or ambiguous in this AI-generated question..."
                className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-3 text-sm text-navy-950 dark:text-slate-100 focus:border-brand-blue focus:outline-none"
              />
              {reportStatus && (
                <p className="text-xs font-bold text-brand-emerald">
                  {reportStatus}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportQuestionId(null)}
                  className="rounded-xl border border-navy-400/60 dark:border-navy-800 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-rose px-4 py-2 text-xs font-bold text-white"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
