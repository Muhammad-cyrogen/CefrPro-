"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  Square,
  Sparkles,
  Clock,
  Award,
  Languages,
  CheckCircle2,
  AlertCircle,
  Loader2,
  History,
  Volume2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import {
  SPEAKING_PROMPTS_2020_2026,
  type SpeakingPromptItem,
} from "@/lib/exam-archive";
import type { PublicUser, SpeakingSubmissionRecord } from "@/types";

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function SpeakingPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);

  const [selectedPrompt, setSelectedPrompt] = useState<SpeakingPromptItem>(
    SPEAKING_PROMPTS_2020_2026[0]
  );
  const [prepSeconds, setPrepSeconds] = useState<number>(60);
  const [prepRunning, setPrepRunning] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioMimeType, setAudioMimeType] = useState<string>("audio/webm");
  const [transcript, setTranscript] = useState("");
  const [micError, setMicError] = useState<string | null>(null);

  const [grading, setGrading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeSubmission, setActiveSubmission] =
    useState<SpeakingSubmissionRecord | null>(null);
  const [history, setHistory] = useState<SpeakingSubmissionRecord[]>([]);
  const [showUzbek, setShowUzbek] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/speaking").then((r) =>
        r.ok ? r.json() : { submissions: [] }
      ),
    ])
      .then(([meJson, spJson]) => {
        if (!mounted) return;
        if (!meJson.user) {
          router.replace("/login");
          return;
        }
        setUser(meJson.user);
        setHistory(spJson.submissions ?? []);
        setLoadingPage(false);
      })
      .catch(() => {
        if (mounted) router.replace("/login");
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  // Prep countdown timer
  useEffect(() => {
    if (!prepRunning || prepSeconds <= 0) {
      if (prepRunning && prepSeconds <= 0) setPrepRunning(false);
      return;
    }
    const t = window.setInterval(() => {
      setPrepSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [prepRunning, prepSeconds]);

  // Recording elapsed timer
  useEffect(() => {
    if (!isRecording) return;
    const t = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [isRecording]);

  function selectPrompt(item: SpeakingPromptItem) {
    setSelectedPrompt(item);
    setPrepSeconds(item.prep_seconds);
    setPrepRunning(false);
    setAudioUrl(null);
    setAudioBase64(null);
    setTranscript("");
    setElapsedSeconds(0);
    setError(null);
    setMicError(null);
  }

  async function startRecording() {
    setMicError(null);
    setError(null);
    setPrepRunning(false);
    setElapsedSeconds(0);
    setAudioUrl(null);
    setAudioBase64(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      setAudioMimeType(mime.split(";")[0]);
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: mime });
        setAudioUrl(URL.createObjectURL(blob));
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = String(reader.result || "");
          const base64 = result.split(",")[1] || "";
          setAudioBase64(base64);
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);

      // Optional live browser SpeechRecognition for instant transcript preview
      const SpeechRecCtor =
        (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
      if (typeof SpeechRecCtor === "function") {
        try {
          const rec = new (SpeechRecCtor as new () => {
            lang: string;
            continuous: boolean;
            interimResults: boolean;
            onresult: (e: {
              results: ArrayLike<{ 0: { transcript: string } }>;
            }) => void;
            start: () => void;
            stop: () => void;
          })();
          rec.lang = "en-US";
          rec.continuous = true;
          rec.interimResults = true;
          rec.onresult = (event) => {
            let full = "";
            for (let i = 0; i < event.results.length; i++) {
              full += event.results[i][0].transcript + " ";
            }
            setTranscript(full.trim());
          };
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // ignore if speech recognition unavailable
        }
      }
    } catch {
      setMicError(
        "Microphone permission denied or unavailable. You can still type/paste your spoken response below to get instant AI Speaking feedback."
      );
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    }
    setIsRecording(false);
  }

  async function handleGradeSpeaking() {
    setError(null);
    if (!audioBase64 && transcript.trim().length < 15) {
      setError(
        "Record your answer with the microphone or type your response (min 15 chars) first."
      );
      return;
    }

    setGrading(true);
    try {
      const res = await fetch("/api/speaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exam_type: selectedPrompt.exam_type,
          part: selectedPrompt.part,
          prompt_title: selectedPrompt.title,
          prompt_text: `${selectedPrompt.prompt}\nBullet points: ${selectedPrompt.bullet_points.join("; ")}`,
          transcript_text: transcript,
          duration_seconds: Math.max(5, elapsedSeconds || 30),
          audio_base64: audioBase64 ?? undefined,
          audio_mime_type: audioMimeType,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to grade speaking.");
        setGrading(false);
        return;
      }
      setActiveSubmission(json.submission);
      setHistory((prev) => [json.submission, ...prev]);
    } catch {
      setError("Network error while grading speaking.");
    } finally {
      setGrading(false);
    }
  }

  function speakModelAnswer(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.96;
    window.speechSynthesis.speak(u);
  }

  if (loadingPage) {
    return (
      <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold text-navy-600 dark:text-navy-400">
          <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
          Loading AI Speaking Simulator...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-rose/15 px-3 py-1 text-xs font-extrabold text-brand-rose mb-2">
            <Mic className="h-3.5 w-3.5" />
            AI Speaking Examiner • Multimodal Audio
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-slate-50">
            AI Speaking Simulator (IELTS & CEFR)
          </h1>
          <p className="mt-1 text-sm text-navy-600 dark:text-navy-400">
            Practice Part 1, Part 2 Cue Cards (1 min prep + 2 min talk), and
            Part 3 with live microphone recording and Gemini 2.5 Flash scoring.
          </p>
        </div>

        {/* Prompt Picker */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SPEAKING_PROMPTS_2020_2026.map((p) => {
            const active = selectedPrompt.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPrompt(p)}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? "border-brand-blue bg-brand-blue/10 dark:bg-brand-blue/20 ring-2 ring-brand-blue/25"
                    : "border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 hover:border-brand-blue/60"
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="rounded bg-brand-teal/15 px-2 py-0.5 text-[10px] font-extrabold text-brand-teal">
                    {p.exam_type} • {p.part.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-bold text-navy-600 dark:text-navy-400">
                    {p.year}
                  </span>
                </div>
                <h3 className="text-xs font-extrabold line-clamp-2">
                  {p.title}
                </h3>
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Cue Card + Microphone Recorder */}
          <section className="lg:col-span-6 rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-panel space-y-5">
            {/* Cue Card */}
            <div className="rounded-xl border border-brand-blue/35 bg-brand-blue/5 dark:bg-navy-950 p-5 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-brand-blue dark:text-brand-teal">
                <span>
                  {selectedPrompt.exam_type} • {selectedPrompt.part}
                </span>
                <span className="tabular-nums">
                  Prep: {selectedPrompt.prep_seconds}s • Talk:{" "}
                  {selectedPrompt.speak_seconds}s
                </span>
              </div>
              <h2 className="text-base font-extrabold text-navy-950 dark:text-white">
                {selectedPrompt.title}
              </h2>
              <p className="text-xs leading-relaxed text-navy-950 dark:text-navy-200">
                {selectedPrompt.prompt}
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs text-navy-600 dark:text-navy-400">
                {selectedPrompt.bullet_points.map((bp, i) => (
                  <li key={i}>{bp}</li>
                ))}
              </ul>
            </div>

            {/* Prep Timer + Record Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-amber" />
                <span className="text-xs font-bold">
                  Prep:{" "}
                  <strong className="tabular-nums text-sm">
                    {formatClock(prepSeconds)}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setPrepRunning((r) => !r)}
                  className="rounded-lg border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-2.5 py-1 text-[11px] font-bold"
                >
                  {prepRunning ? "Pause" : "Start Prep"}
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                {isRecording && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tabular-nums text-brand-rose animate-pulse">
                    ● REC {formatClock(elapsedSeconds)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition-colors ${
                    isRecording
                      ? "bg-brand-rose hover:bg-red-600"
                      : "bg-brand-blue hover:bg-blue-700"
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="h-3.5 w-3.5" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" />
                      Start Speaking
                    </>
                  )}
                </button>
              </div>
            </div>

            {micError && (
              <div className="rounded-xl border border-brand-amber/40 bg-brand-amber/10 p-3 text-xs font-semibold text-brand-amber">
                {micError}
              </div>
            )}

            {audioUrl && (
              <div className="rounded-xl border border-brand-emerald/40 bg-brand-emerald/10 p-3 space-y-2">
                <span className="block text-[11px] font-bold text-brand-emerald">
                  Recording ready ({formatClock(elapsedSeconds)}) — play back
                  before submitting:
                </span>
                <audio controls src={audioUrl} className="w-full h-9" />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1.5">
                Live Speech Transcript (editable / fallback if no mic)
              </label>
              <textarea
                rows={5}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Your spoken words appear here automatically while recording — or type your response directly to test..."
                className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 p-3.5 text-sm leading-relaxed"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-brand-rose/40 bg-brand-rose/10 p-3 text-xs font-semibold text-brand-rose">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              disabled={grading || isRecording}
              onClick={handleGradeSpeaking}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-teal py-3.5 text-sm font-bold text-white shadow-panel hover:opacity-90 disabled:opacity-50"
            >
              {grading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  AI Examiner is evaluating your speaking...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Evaluate My Speaking with AI
                </>
              )}
            </button>
          </section>

          {/* RIGHT: Speaking Examiner Report */}
          <section className="lg:col-span-6 space-y-4">
            {activeSubmission ? (
              <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-panel space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-400/30 dark:border-navy-800 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                      AI Speaking Examiner Band
                    </span>
                    <h2 className="text-xl font-extrabold text-brand-blue dark:text-brand-teal flex items-center gap-2 mt-0.5">
                      <Award className="h-5 w-5" />
                      {activeSubmission.overall_score}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowUzbek((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-teal/50 px-3 py-1.5 text-xs font-bold text-brand-teal hover:bg-brand-teal hover:text-white"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    {showUzbek ? "English Tips" : "O‘zbekcha Maslahat"}
                  </button>
                </div>

                {/* 4 Official Speaking Criteria */}
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      label: "Fluency & Coherence",
                      data: activeSubmission.evaluation_json.criteria
                        .fluency_coherence,
                    },
                    {
                      label: "Pronunciation",
                      data: activeSubmission.evaluation_json.criteria
                        .pronunciation,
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
                        <span className="text-xs font-extrabold">{c.label}</span>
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

                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-brand-emerald/40 bg-brand-emerald/10 p-3.5 space-y-1.5">
                    <span className="font-extrabold text-brand-emerald flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Strengths
                    </span>
                    <ul className="list-disc pl-4 space-y-1">
                      {activeSubmission.evaluation_json.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-brand-amber/40 bg-brand-amber/10 p-3.5 space-y-1.5">
                    <span className="font-extrabold text-brand-amber">
                      {showUzbek
                        ? "Yaxshilash maslahatlari (UZ)"
                        : "Key Improvements"}
                    </span>
                    <ul className="list-disc pl-4 space-y-1">
                      {(showUzbek
                        ? activeSubmission.evaluation_json.improvements_uz
                        : activeSubmission.evaluation_json.improvements_en
                      ).map((imp, i) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* C1 Model Spoken Answer */}
                <div className="rounded-xl border border-brand-teal/40 bg-brand-teal/5 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-brand-teal">
                      Band 8.0 / C1 Spoken Model Answer
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakModelAnswer(
                          activeSubmission.evaluation_json.model_c1_answer
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-teal px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Listen
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-navy-950 dark:text-slate-200">
                    {activeSubmission.evaluation_json.model_c1_answer}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-navy-400/60 dark:border-navy-800 bg-white/70 dark:bg-navy-900/70 p-10 text-center space-y-3">
                <Mic className="mx-auto h-10 w-10 text-brand-teal" />
                <h2 className="text-base font-extrabold">
                  Record Your Answer for Band Feedback
                </h2>
                <p className="text-xs text-navy-600 dark:text-navy-400 max-w-sm mx-auto">
                  Press <strong>Start Speaking</strong> on the left, answer the
                  cue card naturally, stop, and let Gemini evaluate your
                  fluency, pronunciation, grammar, and vocabulary.
                </p>
              </div>
            )}

            {history.length > 0 && (
              <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-600 dark:text-navy-400 flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5" />
                  Speaking History ({history.length})
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSubmission(item)}
                      className="w-full flex items-center justify-between rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 px-3.5 py-2 text-left hover:border-brand-blue"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-bold">
                          {item.prompt_title}
                        </p>
                        <p className="text-[10px] text-navy-600 dark:text-navy-400 tabular-nums">
                          {item.duration_seconds}s •{" "}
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
