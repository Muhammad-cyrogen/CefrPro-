"use client";

import React, { useEffect, useState } from "react";
import {
  Trophy,
  Medal,
  Target,
  Loader2,
  Award,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { LeaderboardEntry, PublicUser } from "@/types";

type Period = "all" | "monthly" | "weekly" | "daily";

const PERIOD_TABS: Array<{ value: Period; label: string }> = [
  { value: "all", label: "All Time" },
  { value: "monthly", label: "Monthly" },
  { value: "weekly", label: "Weekly" },
  { value: "daily", label: "Daily" },
];

export default function LeaderboardPage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [period, setPeriod] = useState<Period>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => setUser(j.user ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch(`/api/leaderboard?period=${period}&page=${page}&limit=25`)
      .then((r) => r.json())
      .then((json) => {
        if (!mounted) return;
        setEntries(json.entries ?? []);
        setTotalPages(json.pagination?.totalPages ?? 1);
        setTotalStudents(json.pagination?.total ?? (json.entries?.length ?? 0));
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [period, page]);

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-amber/15 px-3 py-1 text-xs font-extrabold text-brand-amber mb-2">
              <Trophy className="h-3.5 w-3.5" />
              Fair Weighted Ranking System
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-slate-50">
              CefrPro Student Leaderboard
            </h1>
            <p className="mt-1 text-sm text-navy-600 dark:text-navy-400">
              Difficulty multipliers reward real mastery: A2 (1.0x) • B1 (1.5x)
              • B2 (2.0x) • C1 / IELTS (3.0x).
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-1 self-start">
            {PERIOD_TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setPeriod(t.value);
                  setPage(1);
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  period === t.value
                    ? "bg-brand-blue text-white"
                    : "text-navy-600 dark:text-navy-400 hover:text-navy-950 dark:hover:text-slate-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Top 3 Podium (Page 1 only) */}
        {!loading && page === 1 && entries.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {entries.slice(0, 3).map((entry, idx) => {
              const badgeColor =
                idx === 0
                  ? "text-brand-amber border-brand-amber/50"
                  : idx === 1
                  ? "text-navy-400 border-navy-400/50"
                  : "text-orange-400 border-orange-400/50";
              return (
                <div
                  key={entry.user_id}
                  className={`rounded-2xl border bg-white dark:bg-navy-900 p-5 shadow-panel ${badgeColor}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold tabular-nums">
                      {idx === 0 ? (
                        <Trophy className="h-5 w-5 text-brand-amber" />
                      ) : (
                        <Medal className="h-5 w-5" />
                      )}
                      Rank #{entry.rank}
                    </span>
                    <span className="rounded-lg bg-brand-blue/12 dark:bg-brand-teal/15 px-2.5 py-1 text-[11px] font-bold text-brand-blue dark:text-brand-teal">
                      {entry.estimated_level}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-navy-950 dark:text-slate-50">
                    {entry.first_name} {entry.last_name}
                  </h2>
                  <p className="text-xs text-navy-600 dark:text-navy-400 mb-4">
                    @{entry.username}
                  </p>
                  <div className="flex items-center justify-between border-t border-navy-400/30 dark:border-navy-800 pt-3">
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-navy-600 dark:text-navy-400">
                        Weighted Score
                      </span>
                      <span className="text-xl font-extrabold tabular-nums text-brand-emerald">
                        {entry.weighted_score}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-bold uppercase text-navy-600 dark:text-navy-400">
                        Accuracy
                      </span>
                      <span className="text-base font-extrabold tabular-nums text-navy-950 dark:text-slate-100">
                        {entry.average_accuracy}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Full Table */}
        <section className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-navy-600 dark:text-navy-400">
              <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
              Loading rankings...
            </div>
          ) : entries.length === 0 ? (
            <div className="py-16 text-center text-sm font-semibold text-navy-600 dark:text-navy-400">
              No exam results recorded for this time period yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950/60 text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                  <tr>
                    <th className="py-3.5 pl-5 pr-3">Rank</th>
                    <th className="py-3.5 px-3">Student</th>
                    <th className="py-3.5 px-3">Estimated Level</th>
                    <th className="py-3.5 px-3">Accuracy</th>
                    <th className="py-3.5 px-3">Tests</th>
                    <th className="py-3.5 pl-3 pr-5 text-right">
                      Weighted Points
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-400/25 dark:divide-navy-800">
                  {entries.map((entry) => {
                    const isMe = user?.id === entry.user_id;
                    return (
                      <tr
                        key={entry.user_id}
                        className={`transition-colors ${
                          isMe
                            ? "bg-brand-blue/10 dark:bg-brand-teal/15"
                            : "hover:bg-navy-200/30 dark:hover:bg-navy-800/40"
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-3 font-extrabold tabular-nums">
                          #{entry.rank}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-navy-950 dark:text-slate-100 flex items-center gap-2">
                            {entry.first_name} {entry.last_name}
                            {isMe && (
                              <span className="rounded bg-brand-blue px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-navy-600 dark:text-navy-400">
                            @{entry.username}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-navy-200/60 dark:bg-navy-800 px-2.5 py-1 text-xs font-bold text-navy-950 dark:text-navy-200">
                            <Award className="h-3.5 w-3.5 text-brand-teal" />
                            {entry.estimated_level}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 tabular-nums font-bold">
                          <span className="inline-flex items-center gap-1">
                            <Target className="h-3.5 w-3.5 text-brand-emerald" />
                            {entry.average_accuracy}%
                          </span>
                        </td>
                        <td className="py-3.5 px-3 tabular-nums text-navy-600 dark:text-navy-400 font-semibold">
                          {entry.tests_completed}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right font-extrabold tabular-nums text-brand-emerald">
                          {entry.weighted_score}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-navy-400/40 dark:border-navy-800 px-5 py-3.5 text-xs font-bold">
              <span className="text-navy-600 dark:text-navy-400 tabular-nums">
                Page {page} of {totalPages} • {totalStudents} students
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-navy-400/50 dark:border-navy-800 px-3 py-1.5 disabled:opacity-40 hover:border-brand-blue"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-navy-400/50 dark:border-navy-800 px-3 py-1.5 disabled:opacity-40 hover:border-brand-blue"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
