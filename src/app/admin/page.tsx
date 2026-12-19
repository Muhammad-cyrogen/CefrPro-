"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Users,
  AlertTriangle,
  Trophy,
  Trash2,
  Ban,
  KeyRound,
  CheckCircle2,
  Loader2,
  BookOpen,
  Headphones,
  FileText,
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  Pencil,
  BadgeCheck,
  GraduationCap,
  Crown,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type {
  GeneratedTestRecord,
  LeaderboardEntry,
  PublicUser,
  SkillBreakdown,
  TestQuestion,
} from "@/types";

interface AdminUserRow extends PublicUser {
  skills: SkillBreakdown;
}

interface AdminReportRow {
  id: string;
  test_id: string;
  question_index: number;
  username?: string;
  reason: string;
  created_at: string;
  test?: {
    id: string;
    exam_type: string;
    level: string;
    skill: string;
    topic: string;
    question_count: number;
  };
}

interface AdminOverviewResponse {
  summary: {
    totalUsers: number;
    activeStudents: number;
    totalTestsCompleted: number;
    openReports: number;
  };
  users: AdminUserRow[];
  leaderboard: LeaderboardEntry[];
  reports: AdminReportRow[];
}

export default function AdminPage() {
  const router = useRouter();
  const [me, setMe] = useState<PublicUser | null>(null);
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly" | "all">(
    "all"
  );
  const [activeTab, setActiveTab] = useState<
    "students" | "reports" | "leaderboard"
  >("students");
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [studentQuery, setStudentQuery] = useState("");
  const [studentPage, setStudentPage] = useState(1);
  const STUDENTS_PER_PAGE = 20;

  // Reset password modal
  const [resetTarget, setResetTarget] = useState<AdminUserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");

  // Inline Question Editor modal state
  const [editReport, setEditReport] = useState<AdminReportRow | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editQuestion, setEditQuestion] = useState<TestQuestion | null>(null);
  const [editMarkVerified, setEditMarkVerified] = useState(true);
  const [editError, setEditError] = useState<string | null>(null);

  const fetchOverview = useCallback(
    async (selectedPeriod: string) => {
      setLoading(true);
      const res = await fetch(`/api/admin/overview?period=${selectedPeriod}`);
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        router.replace("/dashboard");
        return;
      }
      const json = (await res.json()) as AdminOverviewResponse;
      setData(json);
      setLoading(false);
    },
    [router]
  );

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => {
        if (!j.user) {
          router.replace("/login");
        } else if (j.user.role !== "admin") {
          router.replace("/dashboard");
        } else {
          setMe(j.user);
        }
      });
  }, [router]);

  useEffect(() => {
    fetchOverview(period);
  }, [period, fetchOverview]);

  async function handleUserAction(
    userId: string,
    action: "toggle_ban" | "reset_password" | "delete" | "toggle_teacher" | "toggle_pro",
    password?: string
  ) {
    setActionMsg(null);
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, new_password: password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setActionMsg(json.error || "Action failed.");
      return;
    }
    setActionMsg("User updated successfully.");
    setResetTarget(null);
    setNewPassword("");
    fetchOverview(period);
  }

  async function handleReportAction(
    action: "delete_test" | "dismiss_report",
    report: AdminReportRow
  ) {
    setActionMsg(null);
    const res = await fetch("/api/admin/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        test_id: report.test_id,
        report_id: report.id,
      }),
    });
    if (res.ok) {
      setActionMsg(
        action === "delete_test"
          ? "Bad AI test deleted from Shared Bank."
          : "Report dismissed."
      );
      fetchOverview(period);
    }
  }

  async function openQuestionEditor(report: AdminReportRow) {
    setEditReport(report);
    setEditQuestion(null);
    setEditError(null);
    setEditMarkVerified(true);
    setEditLoading(true);
    try {
      const res = await fetch(
        `/api/admin/tests/${encodeURIComponent(report.test_id)}`
      );
      const json = await res.json();
      if (!res.ok || !json.test) {
        setEditError(json.error || "Could not load test questions.");
        setEditLoading(false);
        return;
      }
      const test = json.test as GeneratedTestRecord;
      const found = test.questions_json.find(
        (q) => q.id === report.question_index
      );
      if (!found) {
        setEditError(`Question #${report.question_index} not found in test.`);
      } else {
        setEditQuestion({ ...found, options: [...found.options] });
      }
    } catch {
      setEditError("Network error while loading question.");
    } finally {
      setEditLoading(false);
    }
  }

  async function saveQuestionEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editReport || !editQuestion) return;
    setEditSaving(true);
    setEditError(null);
    try {
      const res = await fetch(
        `/api/admin/tests/${encodeURIComponent(editReport.test_id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question_index: editQuestion.id,
            prompt: editQuestion.prompt,
            options: editQuestion.options,
            correct_option_index: editQuestion.correct_option_index,
            correct_answer_text:
              editQuestion.type === "gap_fill"
                ? editQuestion.correct_answer_text
                : editQuestion.options[editQuestion.correct_option_index] ??
                  editQuestion.correct_answer_text,
            accepted_answers: editQuestion.accepted_answers,
            evidence_quote: editQuestion.evidence_quote,
            explanation_en: editQuestion.explanation_en,
            explanation_uz: editQuestion.explanation_uz,
            mark_verified: editMarkVerified,
            report_id: editReport.id,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setEditError(json.error || "Failed to save changes.");
        setEditSaving(false);
        return;
      }
      setEditReport(null);
      setEditQuestion(null);
      setActionMsg(
        editMarkVerified
          ? `Question #${editQuestion.id} fixed & test marked Verified ✓!`
          : `Question #${editQuestion.id} updated and report closed.`
      );
      fetchOverview(period);
    } catch {
      setEditError("Network error while saving.");
    } finally {
      setEditSaving(false);
    }
  }

  function findWeakestSkill(skills: SkillBreakdown): string {
    const entries = (
      ["Reading", "Listening", "Grammar"] as const
    )
      .filter((k) => skills[k].attempts > 0)
      .sort((a, b) => skills[a].accuracy - skills[b].accuracy);
    if (entries.length === 0) return "No data yet";
    const worst = entries[0];
    return `${worst} (${skills[worst].accuracy}%)`;
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={me} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal/15 px-3 py-1 text-xs font-extrabold text-brand-teal mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              Protected Admin Console
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-slate-50">
              CefrPro Admin Panel
            </h1>
            <p className="text-sm text-navy-600 dark:text-navy-400">
              Monitor student weaknesses, moderate AI reports, and manage
              accounts.
            </p>
          </div>

          {actionMsg && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-brand-emerald/40 bg-brand-emerald/15 px-4 py-2 text-xs font-bold text-brand-emerald">
              <CheckCircle2 className="h-4 w-4" />
              {actionMsg}
            </div>
          )}
        </div>

        {/* Summary KPIs */}
        {data && (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total Accounts",
                value: data.summary.totalUsers,
                icon: Users,
                color: "text-brand-blue dark:text-brand-teal",
              },
              {
                label: "Active Students",
                value: data.summary.activeStudents,
                icon: CheckCircle2,
                color: "text-brand-emerald",
              },
              {
                label: "Tests Completed",
                value: data.summary.totalTestsCompleted,
                icon: Trophy,
                color: "text-brand-amber",
              },
              {
                label: "Open AI Reports",
                value: data.summary.openReports,
                icon: AlertTriangle,
                color: "text-brand-rose",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                      {card.label}
                    </span>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                  <p className="mt-3 text-2xl font-extrabold tabular-nums text-navy-950 dark:text-slate-50">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </section>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-1">
            {[
              { id: "students" as const, label: "Students & Weaknesses" },
              {
                id: "reports" as const,
                label: `Reported Questions (${data?.reports.length ?? 0})`,
              },
              { id: "leaderboard" as const, label: "Filtered Rankings" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                  activeTab === tab.id
                    ? "bg-brand-blue text-white"
                    : "text-navy-600 dark:text-navy-400 hover:text-navy-950 dark:hover:text-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "leaderboard" && (
            <div className="inline-flex rounded-xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-1">
              {(["daily", "weekly", "monthly", "all"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${
                    period === p
                      ? "bg-brand-teal text-white"
                      : "text-navy-600 dark:text-navy-400"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading || !data ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm font-semibold text-navy-600 dark:text-navy-400">
            <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
            Loading admin analytics...
          </div>
        ) : activeTab === "students" ? (
          (() => {
            const q = studentQuery.trim().toLowerCase();
            const filteredUsers = q
              ? data.users.filter(
                  (u) =>
                    `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
                    u.username.toLowerCase().includes(q) ||
                    (u.telegram_username ?? "").toLowerCase().includes(q)
                )
              : data.users;
            const totalStudentPages = Math.max(
              1,
              Math.ceil(filteredUsers.length / STUDENTS_PER_PAGE)
            );
            const currentStudentPage = Math.min(studentPage, totalStudentPages);
            const pagedUsers = filteredUsers.slice(
              (currentStudentPage - 1) * STUDENTS_PER_PAGE,
              currentStudentPage * STUDENTS_PER_PAGE
            );

            return (
          <section className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 shadow-sm overflow-hidden">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-navy-400/40 dark:border-navy-800 px-5 py-3.5">
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-600 dark:text-navy-400" />
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => {
                    setStudentQuery(e.target.value);
                    setStudentPage(1);
                  }}
                  placeholder="Search name, @username, telegram..."
                  className="w-full rounded-xl border border-navy-400/50 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 pl-9 pr-3 py-2 text-xs font-medium text-navy-950 dark:text-slate-100 focus:border-brand-blue focus:outline-none"
                />
              </div>
              <span className="text-xs font-bold text-navy-600 dark:text-navy-400 tabular-nums">
                Showing {pagedUsers.length} of {filteredUsers.length} accounts
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950/60 text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                  <tr>
                    <th className="py-3.5 pl-5 pr-3">Student</th>
                    <th className="py-3.5 px-3">Skill Breakdown</th>
                    <th className="py-3.5 px-3">Weakest Area</th>
                    <th className="py-3.5 px-3">Score / Acc</th>
                    <th className="py-3.5 px-3">Last Active</th>
                    <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-400/25 dark:divide-navy-800">
                  {pagedUsers.map((u) => (
                    <tr
                      key={u.id}
                      className={
                        u.is_banned
                          ? "bg-brand-rose/5 opacity-75"
                          : "hover:bg-navy-200/25 dark:hover:bg-navy-800/40"
                      }
                    >
                      <td className="py-4 pl-5 pr-3">
                        <div className="font-bold text-navy-950 dark:text-slate-100 flex items-center gap-2">
                          {u.first_name} {u.last_name}
                          {u.role === "admin" && (
                            <span className="rounded bg-brand-teal/20 px-1.5 py-0.5 text-[10px] font-extrabold text-brand-teal">
                              ADMIN
                            </span>
                          )}
                          {u.role === "teacher" && (
                            <span className="rounded bg-brand-blue/20 px-1.5 py-0.5 text-[10px] font-extrabold text-brand-blue dark:text-brand-teal">
                              TEACHER
                            </span>
                          )}
                          {u.plan === "pro" && (
                            <span className="rounded bg-brand-amber/20 px-1.5 py-0.5 text-[10px] font-extrabold text-brand-amber">
                              PRO ★
                            </span>
                          )}
                          {u.is_banned && (
                            <span className="rounded bg-brand-rose/20 px-1.5 py-0.5 text-[10px] font-extrabold text-brand-rose">
                              BLOCKED
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-navy-600 dark:text-navy-400">
                          @{u.username}
                          {u.telegram_username ? ` • ${u.telegram_username}` : ""}
                        </div>
                      </td>
                      <td className="py-4 px-3">
                        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold tabular-nums">
                          <span className="inline-flex items-center gap-1 rounded-md bg-navy-200/60 dark:bg-navy-800 px-2 py-1">
                            <BookOpen className="h-3 w-3 text-brand-blue" />
                            R: {u.skills.Reading.attempts > 0 ? `${u.skills.Reading.accuracy}%` : "—"}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-navy-200/60 dark:bg-navy-800 px-2 py-1">
                            <Headphones className="h-3 w-3 text-brand-teal" />
                            L: {u.skills.Listening.attempts > 0 ? `${u.skills.Listening.accuracy}%` : "—"}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-navy-200/60 dark:bg-navy-800 px-2 py-1">
                            <FileText className="h-3 w-3 text-brand-amber" />
                            G: {u.skills.Grammar.attempts > 0 ? `${u.skills.Grammar.accuracy}%` : "—"}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-3 text-xs font-bold text-brand-amber">
                        {findWeakestSkill(u.skills)}
                      </td>
                      <td className="py-4 px-3 tabular-nums">
                        <div className="font-extrabold text-brand-emerald">
                          {u.weighted_score.toFixed(1)} pts
                        </div>
                        <div className="text-xs text-navy-600 dark:text-navy-400">
                          {u.average_accuracy.toFixed(1)}% ({u.tests_completed} tests)
                        </div>
                      </td>
                      <td className="py-4 px-3 text-xs text-navy-600 dark:text-navy-400 tabular-nums">
                        {new Date(u.last_active_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 pl-3 pr-5 text-right">
                        {u.id !== me?.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleUserAction(u.id, "toggle_pro")}
                              className={`rounded-lg border p-2 transition-colors ${
                                u.plan === "pro"
                                  ? "border-brand-amber bg-brand-amber/20 text-brand-amber"
                                  : "border-navy-400/50 dark:border-navy-800 text-navy-600 dark:text-navy-400 hover:border-brand-amber hover:text-brand-amber"
                              }`}
                              title={
                                u.plan === "pro"
                                  ? "Cancel PRO plan"
                                  : "Activate 30-day PRO plan"
                              }
                            >
                              <Crown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUserAction(u.id, "toggle_teacher")
                              }
                              className={`rounded-lg border p-2 transition-colors ${
                                u.role === "teacher"
                                  ? "border-brand-blue bg-brand-blue/15 text-brand-blue dark:text-brand-teal"
                                  : "border-navy-400/50 dark:border-navy-800 text-navy-600 dark:text-navy-400 hover:border-brand-teal hover:text-brand-teal"
                              }`}
                              title={
                                u.role === "teacher"
                                  ? "Demote Teacher to Student"
                                  : "Promote to Teacher"
                              }
                            >
                              <GraduationCap className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResetTarget(u);
                                setNewPassword("");
                              }}
                              className="rounded-lg border border-navy-400/50 dark:border-navy-800 p-2 text-navy-600 dark:text-navy-400 hover:border-brand-blue hover:text-brand-blue"
                              title="Reset password"
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUserAction(u.id, "toggle_ban")}
                              className="rounded-lg border border-navy-400/50 dark:border-navy-800 p-2 text-navy-600 dark:text-navy-400 hover:border-brand-amber hover:text-brand-amber"
                              title={u.is_banned ? "Unblock user" : "Block user"}
                            >
                              <Ban className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUserAction(u.id, "delete")}
                              className="rounded-lg border border-navy-400/50 dark:border-navy-800 p-2 text-navy-600 dark:text-navy-400 hover:border-brand-rose hover:text-brand-rose"
                              title="Delete user"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-navy-600 dark:text-navy-400">
                            Current Admin
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalStudentPages > 1 && (
              <div className="flex items-center justify-between border-t border-navy-400/40 dark:border-navy-800 px-5 py-3 text-xs font-bold">
                <span className="text-navy-600 dark:text-navy-400 tabular-nums">
                  Page {currentStudentPage} of {totalStudentPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentStudentPage <= 1}
                    onClick={() => setStudentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-navy-400/50 dark:border-navy-800 px-3 py-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={currentStudentPage >= totalStudentPages}
                    onClick={() =>
                      setStudentPage((p) => Math.min(totalStudentPages, p + 1))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-navy-400/50 dark:border-navy-800 px-3 py-1.5 disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </section>
            );
          })()
        ) : activeTab === "reports" ? (
          <section className="space-y-4">
            {data.reports.length === 0 ? (
              <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-12 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-brand-emerald mb-2" />
                <p className="text-sm font-bold text-navy-950 dark:text-slate-100">
                  All clear! No open reported AI questions.
                </p>
              </div>
            ) : (
              data.reports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-2xl border border-brand-rose/40 bg-white dark:bg-navy-900 p-5 shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-brand-rose/15 px-2.5 py-0.5 text-xs font-extrabold text-brand-rose">
                        Question #{rep.question_index}
                      </span>
                      <span className="text-sm font-extrabold text-navy-950 dark:text-slate-50">
                        {rep.test
                          ? `${rep.test.exam_type} ${rep.test.level} • ${rep.test.skill} (${rep.test.topic})`
                          : `Test ${rep.test_id.slice(0, 8)}`}
                      </span>
                    </div>
                    <p className="text-sm text-navy-950 dark:text-navy-200">
                      &ldquo;{rep.reason}&rdquo;
                    </p>
                    <p className="text-xs text-navy-600 dark:text-navy-400">
                      Reported by @{rep.username ?? "student"} •{" "}
                      {new Date(rep.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openQuestionEditor(rep)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Question
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReportAction("dismiss_report", rep)}
                      className="rounded-xl border border-navy-400/60 dark:border-navy-800 px-3.5 py-2 text-xs font-bold hover:border-brand-emerald hover:text-brand-emerald transition-colors"
                    >
                      Dismiss Report
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReportAction("delete_test", rep)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-rose px-3.5 py-2 text-xs font-bold text-white hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete AI Test
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        ) : (
          <section className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950/60 text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                  <tr>
                    <th className="py-3.5 pl-5 pr-3">Rank</th>
                    <th className="py-3.5 px-3">Student</th>
                    <th className="py-3.5 px-3">Estimated Level</th>
                    <th className="py-3.5 px-3">Accuracy</th>
                    <th className="py-3.5 pl-3 pr-5 text-right">
                      Weighted Points
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-400/25 dark:divide-navy-800">
                  {data.leaderboard.map((row) => (
                    <tr key={row.user_id}>
                      <td className="py-3.5 pl-5 pr-3 font-extrabold tabular-nums">
                        #{row.rank}
                      </td>
                      <td className="py-3.5 px-3 font-bold">
                        {row.first_name} {row.last_name}{" "}
                        <span className="text-xs font-normal text-navy-600 dark:text-navy-400">
                          @{row.username}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-semibold">
                        {row.estimated_level}
                      </td>
                      <td className="py-3.5 px-3 tabular-nums font-bold">
                        {row.average_accuracy}%
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right font-extrabold tabular-nums text-brand-emerald">
                        {row.weighted_score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* INLINE QUESTION EDITOR MODAL */}
      {editReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-panel space-y-4">
            <div className="flex items-center justify-between border-b border-navy-400/30 dark:border-navy-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold flex items-center gap-2">
                  <Pencil className="h-4 w-4 text-brand-blue dark:text-brand-teal" />
                  Edit Question #{editReport.question_index}
                </h3>
                <p className="text-xs text-navy-600 dark:text-navy-400 mt-0.5">
                  Report reason: &ldquo;{editReport.reason}&rdquo;
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditReport(null)}
                className="text-navy-600 dark:text-navy-400 hover:text-navy-950 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {editLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm font-semibold text-navy-600 dark:text-navy-400">
                <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
                Loading question details...
              </div>
            ) : editError && !editQuestion ? (
              <p className="text-sm font-bold text-brand-rose">{editError}</p>
            ) : (
              editQuestion && (
                <form onSubmit={saveQuestionEdit} className="space-y-4">
                  {editError && (
                    <p className="rounded-xl bg-brand-rose/10 border border-brand-rose/40 p-3 text-xs font-bold text-brand-rose">
                      {editError}
                    </p>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1">
                      Question Prompt ({editQuestion.type.toUpperCase()})
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={editQuestion.prompt}
                      onChange={(e) =>
                        setEditQuestion({ ...editQuestion, prompt: e.target.value })
                      }
                      className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-3 text-sm"
                    />
                  </div>

                  {editQuestion.type === "gap_fill" ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1">
                          Correct Answer
                        </label>
                        <input
                          type="text"
                          required
                          value={editQuestion.correct_answer_text}
                          onChange={(e) =>
                            setEditQuestion({
                              ...editQuestion,
                              correct_answer_text: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1">
                          Accepted Alternatives (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={(editQuestion.accepted_answers ?? []).join(", ")}
                          onChange={(e) =>
                            setEditQuestion({
                              ...editQuestion,
                              accepted_answers: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                        Options (select radio for correct answer)
                      </label>
                      {editQuestion.options.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="correct_option_index"
                            checked={editQuestion.correct_option_index === idx}
                            onChange={() =>
                              setEditQuestion({
                                ...editQuestion,
                                correct_option_index: idx,
                                correct_answer_text: opt,
                              })
                            }
                            className="h-4 w-4 accent-brand-emerald"
                          />
                          <input
                            type="text"
                            required
                            value={opt}
                            onChange={(e) => {
                              const nextOpts = [...editQuestion.options];
                              nextOpts[idx] = e.target.value;
                              setEditQuestion({
                                ...editQuestion,
                                options: nextOpts,
                                correct_answer_text:
                                  editQuestion.correct_option_index === idx
                                    ? e.target.value
                                    : editQuestion.correct_answer_text,
                              });
                            }}
                            className="flex-1 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1">
                      Verbatim Evidence Quote (highlighted in passage)
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={editQuestion.evidence_quote}
                      onChange={(e) =>
                        setEditQuestion({
                          ...editQuestion,
                          evidence_quote: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-brand-amber/50 bg-brand-highlight/20 dark:bg-navy-950 p-3 text-xs"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1">
                        Explanation (English)
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={editQuestion.explanation_en}
                        onChange={(e) =>
                          setEditQuestion({
                            ...editQuestion,
                            explanation_en: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1">
                        Explanation (O‘zbekcha)
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={editQuestion.explanation_uz}
                        onChange={(e) =>
                          setEditQuestion({
                            ...editQuestion,
                            explanation_uz: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 p-2.5 text-xs"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 rounded-xl border border-brand-emerald/40 bg-brand-emerald/10 px-3.5 py-2.5 text-xs font-bold text-brand-emerald cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editMarkVerified}
                      onChange={(e) => setEditMarkVerified(e.target.checked)}
                      className="h-4 w-4 accent-brand-emerald"
                    />
                    <BadgeCheck className="h-4 w-4" />
                    Mark test as Verified ✓ (prioritized first in Shared Test Bank)
                  </label>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditReport(null)}
                      className="rounded-xl border border-navy-400/60 dark:border-navy-800 px-4 py-2 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={editSaving}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-emerald px-5 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
                    >
                      {editSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Save Fix & Close Report
                    </button>
                  </div>
                </form>
              )
            )}
          </div>
        </div>
      )}

      {/* RESET PASSWORD MODAL */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-panel space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                Reset Password: @{resetTarget.username}
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="text-navy-600 dark:text-navy-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2.5 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-xl border border-navy-400/60 dark:border-navy-800 px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={newPassword.length < 6}
                onClick={() =>
                  handleUserAction(resetTarget.id, "reset_password", newPassword)
                }
                className="rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Save New Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
