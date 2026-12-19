"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Crown,
  CheckCircle2,
  Sparkles,
  Building2,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { PublicUser } from "@/types";

export default function PricingPage() {
  const [user, setUser] = useState<PublicUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => setUser(j.user ?? null))
      .catch(() => {});
  }, []);

  const isPro = true; // Launch Promo: PRO is currently free for all users

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-amber/15 px-3.5 py-1 text-xs font-extrabold text-brand-amber">
            <Crown className="h-3.5 w-3.5" />
            CefrPro Subscription Plans
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-950 dark:text-slate-50">
            Unlock Unlimited AI Exam Mastery
          </h1>
          <p className="text-sm sm:text-base text-navy-600 dark:text-navy-400">
            Start free forever with our Shared Test Bank, or upgrade to{" "}
            <strong>CefrPro PRO</strong> for unlimited fresh AI mocks, Writing
            & Speaking coaching, and priority audio.
          </p>
          {user && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 px-4 py-2 text-xs font-bold">
              Current plan for @{user.username}:{" "}
              <span
                className={
                  isPro ? "text-brand-amber font-extrabold" : "text-brand-teal"
                }
              >
                {isPro ? "PRO ★ Active (Free Promo)" : "Free Plan"}
              </span>
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* FREE */}
          <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-7 flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                Free Student
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold tabular-nums">
                  0 UZS
                </span>
                <span className="text-xs text-navy-600 dark:text-navy-400">
                  / forever
                </span>
              </div>
              <p className="text-xs text-navy-600 dark:text-navy-400">
                Everything you need to start practicing CEFR & IELTS daily.
              </p>
              <ul className="space-y-2.5 pt-2 text-xs font-medium">
                {[
                  "3 fresh AI-generated exams per day",
                  "Unlimited Shared Test Bank exams",
                  "Smart Review with AI Evidence Highlighting",
                  "Mistakes Bank, Vocabulary Flashcards & Leaderboard",
                  "Join your Teacher's group with JOIN CODE",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-emerald shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={user ? "/dashboard" : "/register"}
              className="mt-6 block w-full rounded-xl border border-navy-400/60 dark:border-navy-800 py-3 text-center text-xs font-bold hover:border-brand-blue transition-colors"
            >
              {user ? "Go to Dashboard" : "Create Free Account"}
            </Link>
          </div>

          {/* PRO */}
          <div className="relative rounded-2xl border-2 border-brand-blue bg-white dark:bg-navy-900 p-7 flex flex-col justify-between shadow-panel">
            <span className="absolute -top-3 right-6 rounded-full bg-brand-emerald px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
              Free Launch Promo
            </span>
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-brand-amber">
                <Sparkles className="h-3.5 w-3.5" />
                CefrPro PRO
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tabular-nums text-brand-emerald">
                  0 UZS
                </span>
                <span className="text-sm font-bold tabular-nums line-through text-navy-600 dark:text-navy-400">
                  49,000 UZS
                </span>
                <span className="text-xs text-navy-600 dark:text-navy-400">
                  / free for now
                </span>
              </div>
              <p className="text-xs text-navy-600 dark:text-navy-400">
                Full 4-skill exam simulator for serious Band 7.5+ & CEFR C1
                candidates.
              </p>
              <ul className="space-y-2.5 pt-2 text-xs font-semibold">
                {[
                  "Unlimited fresh Gemini 2.5 Flash AI exams (no 3/day cap)",
                  "100% AI 3-Part Full Mock Exams (40 questions)",
                  "Unlimited AI Writing Grader + C1 Model Rewrites",
                  "Unlimited AI Speaking Simulator (Part 1, 2 & 3)",
                  "Full 2020–2026 Exam Topics Archive & Priority Support",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-blue dark:text-brand-teal shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2">
              <Link
                href={user ? "/dashboard" : "/register"}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-emerald py-3 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Use PRO Features Free Now
              </Link>
              <a
                href="https://t.me/franklin_toga"
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-blue/50 py-2.5 text-xs font-bold text-brand-blue dark:text-brand-teal hover:bg-brand-blue hover:text-white transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                Contact @franklin_toga on Telegram
              </a>
            </div>
          </div>

          {/* LEARNING CENTERS B2B */}
          <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-7 flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-brand-teal">
                <Building2 className="h-3.5 w-3.5" />
                Learning Centers (B2B)
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold tabular-nums">
                  Custom
                </span>
                <span className="text-xs text-navy-600 dark:text-navy-400">
                  / 20+ students
                </span>
              </div>
              <p className="text-xs text-navy-600 dark:text-navy-400">
                Designed for IELTS & CEFR academies and private tutors across
                Uzbekistan.
              </p>
              <ul className="space-y-2.5 pt-2 text-xs font-medium">
                {[
                  "Dedicated Teacher Dashboard (/teacher)",
                  "Unlimited student groups & JOIN CODEs",
                  "One-click Mock Homework assignments",
                  "Inspect every student's Writing & Speaking scores",
                  "Custom branding & Admin analytics",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-brand-teal shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href="https://t.me/franklin_toga"
              target="_blank"
              rel="noreferrer"
              className="mt-6 block w-full rounded-xl border border-brand-teal/60 py-3 text-center text-xs font-bold text-brand-teal hover:bg-brand-teal hover:text-white transition-colors"
            >
              Contact @franklin_toga for B2B Plan
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
