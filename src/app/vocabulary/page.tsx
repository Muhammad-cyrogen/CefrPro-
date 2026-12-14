"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookMarked,
  Volume2,
  Trash2,
  Plus,
  Loader2,
  Shuffle,
  Eye,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { PublicUser, SavedVocabularyRecord } from "@/types";

export default function VocabularyPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [words, setWords] = useState<SavedVocabularyRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [newWord, setNewWord] = useState("");
  const [newTranslation, setNewTranslation] = useState("");
  const [newContext, setNewContext] = useState("");
  const [saving, setSaving] = useState(false);

  // Flashcard mode
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/vocabulary").then((r) => (r.ok ? r.json() : { words: [] })),
    ])
      .then(([meJson, vJson]) => {
        if (!mounted) return;
        if (!meJson.user) {
          router.replace("/login");
          return;
        }
        setUser(meJson.user);
        setWords(vJson.words ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  function speakWord(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    window.speechSynthesis.speak(u);
  }

  async function handleAddWord(e: React.FormEvent) {
    e.preventDefault();
    if (!newWord.trim() || !newTranslation.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/vocabulary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: newWord,
          translation_uz: newTranslation,
          context_sentence: newContext,
        }),
      });
      const json = await res.json();
      if (res.ok && json.word) {
        setWords((prev) => [json.word, ...prev]);
        setNewWord("");
        setNewTranslation("");
        setNewContext("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/vocabulary?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setWords((prev) => prev.filter((w) => w.id !== id));
  }

  const currentCard = words[cardIndex % Math.max(1, words.length)];

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal/15 px-3 py-1 text-xs font-extrabold text-brand-teal mb-2">
              <BookMarked className="h-3.5 w-3.5" />
              Personal Vocabulary Bank
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-slate-50">
              My Saved Vocabulary
            </h1>
            <p className="text-sm text-navy-600 dark:text-navy-400">
              Save academic words from Smart Review and practice them with
              flashcards & British pronunciation.
            </p>
          </div>

          {words.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setFlashcardMode((v) => !v);
                setRevealed(false);
                setCardIndex(0);
              }}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-brand-blue px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
            >
              <Shuffle className="h-4 w-4" />
              {flashcardMode ? "Back to Word List" : "Practice Flashcards"}
            </button>
          )}
        </div>

        {/* Add Word Form */}
        <form
          onSubmit={handleAddWord}
          className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm grid gap-3 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder="English word (e.g. mitigate)"
            className="sm:col-span-3 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            value={newTranslation}
            onChange={(e) => setNewTranslation(e.target.value)}
            placeholder="O‘zbekcha tarjimasi"
            className="sm:col-span-4 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            value={newContext}
            onChange={(e) => setNewContext(e.target.value)}
            placeholder="Context sentence (optional)"
            className="sm:col-span-3 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-teal px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Save
          </button>
        </form>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-navy-600 dark:text-navy-400">
            <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
            Loading vocabulary...
          </div>
        ) : words.length === 0 ? (
          <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-12 text-center text-sm font-semibold text-navy-600 dark:text-navy-400">
            No saved words yet. Add your first academic word above or save words
            directly from Smart Review!
          </div>
        ) : flashcardMode && currentCard ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-brand-teal/50 bg-white dark:bg-navy-900 p-8 text-center shadow-panel space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 tabular-nums">
              Card {(cardIndex % words.length) + 1} of {words.length}
            </span>
            <div className="flex items-center justify-center gap-3">
              <h2 className="text-3xl font-extrabold text-navy-950 dark:text-white">
                {currentCard.word}
              </h2>
              <button
                type="button"
                onClick={() => speakWord(currentCard.word)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue/15 text-brand-blue dark:text-brand-teal"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
            {currentCard.context_sentence && (
              <p className="text-xs italic text-navy-600 dark:text-navy-400">
                &ldquo;{currentCard.context_sentence}&rdquo;
              </p>
            )}
            {revealed ? (
              <div className="rounded-xl bg-brand-emerald/15 border border-brand-emerald/40 p-4 text-base font-bold text-brand-emerald">
                {currentCard.translation_uz}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-navy-400/60 dark:border-navy-800 px-5 py-2.5 text-xs font-bold"
              >
                <Eye className="h-4 w-4" />
                Reveal Uzbek Translation
              </button>
            )}
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCardIndex((i) => (i + 1) % words.length);
                  setRevealed(false);
                }}
                className="rounded-xl bg-brand-blue px-6 py-2.5 text-xs font-bold text-white"
              >
                Next Flashcard →
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {words.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-4 shadow-sm flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-extrabold text-navy-950 dark:text-slate-50">
                        {w.word}
                      </h3>
                      <button
                        type="button"
                        onClick={() => speakWord(w.word)}
                        className="text-brand-blue dark:text-brand-teal hover:opacity-80"
                        title="Listen pronunciation"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-brand-emerald mt-0.5">
                      {w.translation_uz}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(w.id)}
                    className="text-navy-600 dark:text-navy-400 hover:text-brand-rose"
                    title="Delete word"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {w.context_sentence && (
                  <p className="text-xs italic text-navy-600 dark:text-navy-400 border-t border-navy-400/25 dark:border-navy-800 pt-2">
                    &ldquo;{w.context_sentence}&rdquo;
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
