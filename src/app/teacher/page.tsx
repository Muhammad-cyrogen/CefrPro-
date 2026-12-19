"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Plus,
  Copy,
  Check,
  Trash2,
  BookOpen,
  Headphones,
  FileText,
  PenTool,
  ClipboardList,
  Loader2,
  GraduationCap,
  X,
  Calendar,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type {
  ClassroomStudentSummary,
  ExamLevel,
  ExamSkill,
  ExamType,
  PublicUser,
  TeacherClassroomView,
} from "@/types";

export default function TeacherDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [classrooms, setClassrooms] = useState<TeacherClassroomView[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"students" | "assignments">(
    "students"
  );
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Create classroom form
  const [groupName, setGroupName] = useState("");
  const [targetLevel, setTargetLevel] = useState("CEFR B2");
  const [creatingGroup, setCreatingGroup] = useState(false);

  // Create assignment form
  const [hwTitle, setHwTitle] = useState("");
  const [hwExamType, setHwExamType] = useState<ExamType>("CEFR");
  const [hwLevel, setHwLevel] = useState<ExamLevel>("B2");
  const [hwSkill, setHwSkill] = useState<ExamSkill>("Reading");
  const [hwTopic, setHwTopic] = useState("Random");
  const [hwCount, setHwCount] = useState<10 | 20 | 40>(10);
  const [hwDueDate, setHwDueDate] = useState("");
  const [creatingHw, setCreatingHw] = useState(false);

  // Inspect student's writing submissions modal
  const [inspectStudent, setInspectStudent] =
    useState<ClassroomStudentSummary | null>(null);

  const loadClassrooms = useCallback(async () => {
    const res = await fetch("/api/teacher/classrooms");
    if (res.status === 401) {
      router.replace("/login");
      return;
    }
    if (res.status === 403) {
      router.replace("/dashboard");
      return;
    }
    const json = await res.json();
    const list = (json.classrooms ?? []) as TeacherClassroomView[];
    setClassrooms(list);
    setSelectedRoomId((prev) =>
      prev && list.some((r) => r.id === prev) ? prev : list[0]?.id ?? null
    );
    setLoading(false);
  }, [router]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => {
        if (!j.user) {
          router.replace("/login");
        } else if (j.user.role !== "teacher" && j.user.role !== "admin") {
          router.replace("/dashboard");
        } else {
          setUser(j.user);
          loadClassrooms();
        }
      });
  }, [router, loadClassrooms]);

  async function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!groupName.trim()) return;
    setCreatingGroup(true);
    setToast(null);
    try {
      const res = await fetch("/api/teacher/classrooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: groupName,
          target_level: targetLevel,
        }),
      });
      const json = await res.json();
      if (res.ok && json.classroom) {
        setGroupName("");
        setToast(`Group created! Share code ${json.classroom.join_code} with your students.`);
        await loadClassrooms();
        setSelectedRoomId(json.classroom.id);
      }
    } finally {
      setCreatingGroup(false);
    }
  }

  async function handleDeleteGroup(id: string) {
    await fetch(`/api/teacher/classrooms?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setToast("Group deleted.");
    loadClassrooms();
  }

  async function handleCreateAssignment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRoomId || !hwTitle.trim()) return;
    setCreatingHw(true);
    setToast(null);
    try {
      const res = await fetch("/api/teacher/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classroom_id: selectedRoomId,
          title: hwTitle,
          exam_type: hwExamType,
          level: hwLevel,
          skill: hwSkill,
          topic: hwTopic,
          question_count: hwCount,
          due_date: hwDueDate || null,
        }),
      });
      if (res.ok) {
        setHwTitle("");
        setHwDueDate("");
        setToast("Homework assigned to the group!");
        await loadClassrooms();
      }
    } finally {
      setCreatingHw(false);
    }
  }

  function copyCode(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  }

  const selectedRoom =
    classrooms.find((r) => r.id === selectedRoomId) ?? classrooms[0] ?? null;

  const totalStudents = classrooms.reduce((s, r) => s + r.students.length, 0);
  const totalAssignments = classrooms.reduce(
    (s, r) => s + r.assignments.length,
    0
  );
  const allStudents = classrooms.flatMap((r) => r.students);
  const avgAccuracy =
    allStudents.length > 0
      ? Math.round(
          allStudents.reduce((s, st) => s + st.average_accuracy, 0) /
            allStudents.length
        )
      : 0;

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue/15 px-3 py-1 text-xs font-extrabold text-brand-blue dark:text-brand-teal mb-2">
              <GraduationCap className="h-3.5 w-3.5" />
              Teacher Monitoring Console
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 dark:text-slate-50">
              Teacher Dashboard
            </h1>
            <p className="text-sm text-navy-600 dark:text-navy-400">
              Create student groups, track Reading/Listening/Grammar/Writing
              progress, and assign mock homework.
            </p>
          </div>
          {toast && (
            <div className="rounded-xl border border-brand-emerald/40 bg-brand-emerald/15 px-4 py-2 text-xs font-bold text-brand-emerald">
              {toast}
            </div>
          )}
        </div>

        {/* 4 KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "My Groups", value: classrooms.length, icon: Users },
            { label: "Enrolled Students", value: totalStudents, icon: GraduationCap },
            { label: "Avg Group Accuracy", value: `${avgAccuracy}%`, icon: BookOpen },
            { label: "Assigned Homeworks", value: totalAssignments, icon: ClipboardList },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                    {k.label}
                  </span>
                  <Icon className="h-5 w-5 text-brand-blue dark:text-brand-teal" />
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-navy-950 dark:text-slate-50">
                  {k.value}
                </p>
              </div>
            );
          })}
        </section>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm font-semibold text-navy-600 dark:text-navy-400">
            <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
            Loading your classrooms...
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT: Groups List & Create Group */}
            <aside className="lg:col-span-4 space-y-4">
              <form
                onSubmit={handleCreateGroup}
                className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 shadow-sm space-y-3"
              >
                <h2 className="text-sm font-extrabold">Create New Group</h2>
                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. IELTS 7.0 Evening Group"
                  className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2.5 text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={targetLevel}
                    onChange={(e) => setTargetLevel(e.target.value)}
                    className="flex-1 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-bold"
                  >
                    <option value="CEFR A2">CEFR A2</option>
                    <option value="CEFR B1">CEFR B1</option>
                    <option value="CEFR B2">CEFR B2</option>
                    <option value="CEFR C1">CEFR C1</option>
                    <option value="IELTS Academic">IELTS Academic</option>
                    <option value="IELTS General">IELTS General</option>
                  </select>
                  <button
                    type="submit"
                    disabled={creatingGroup}
                    className="inline-flex items-center gap-1 rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    Create
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {classrooms.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-navy-400/50 dark:border-navy-800 p-6 text-center text-xs text-navy-600 dark:text-navy-400">
                    No groups yet. Create your first group above to get a Join
                    Code.
                  </div>
                ) : (
                  classrooms.map((room) => {
                    const active = selectedRoom?.id === room.id;
                    return (
                      <div
                        key={room.id}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                          active
                            ? "border-brand-blue bg-brand-blue/10 dark:bg-brand-blue/20"
                            : "border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 hover:border-brand-blue/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-extrabold text-navy-950 dark:text-slate-100">
                              {room.name}
                            </h3>
                            <p className="text-[11px] text-navy-600 dark:text-navy-400 mt-0.5 tabular-nums">
                              {room.target_level} • {room.students.length}{" "}
                              students • {room.assignments.length} tasks
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteGroup(room.id);
                            }}
                            className="text-navy-600 dark:text-navy-400 hover:text-brand-rose p-1"
                            title="Delete group"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between rounded-lg bg-navy-200/50 dark:bg-navy-950 px-3 py-1.5">
                          <span className="text-xs font-extrabold tracking-wider text-brand-teal tabular-nums">
                            {room.join_code}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyCode(room.join_code);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-navy-600 dark:text-navy-400 hover:text-brand-blue"
                          >
                            {copiedCode === room.join_code ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-brand-emerald" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy Code
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* RIGHT: Selected Group Students & Homework */}
            <section className="lg:col-span-8 space-y-4">
              {selectedRoom ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-4">
                    <div>
                      <h2 className="text-lg font-extrabold">
                        {selectedRoom.name}
                      </h2>
                      <p className="text-xs text-navy-600 dark:text-navy-400">
                        Join Code:{" "}
                        <strong className="text-brand-teal">
                          {selectedRoom.join_code}
                        </strong>{" "}
                        • Students enter this on their Dashboard
                      </p>
                    </div>
                    <div className="inline-flex rounded-xl border border-navy-400/50 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950 p-1">
                      <button
                        type="button"
                        onClick={() => setActiveTab("students")}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                          activeTab === "students"
                            ? "bg-brand-blue text-white"
                            : "text-navy-600 dark:text-navy-400"
                        }`}
                      >
                        Students ({selectedRoom.students.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("assignments")}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                          activeTab === "assignments"
                            ? "bg-brand-blue text-white"
                            : "text-navy-600 dark:text-navy-400"
                        }`}
                      >
                        Homework ({selectedRoom.assignments.length})
                      </button>
                    </div>
                  </div>

                  {activeTab === "students" ? (
                    <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 shadow-sm overflow-hidden">
                      {selectedRoom.students.length === 0 ? (
                        <div className="p-12 text-center text-sm text-navy-600 dark:text-navy-400">
                          No students have joined yet. Share{" "}
                          <strong className="text-brand-teal">
                            {selectedRoom.join_code}
                          </strong>{" "}
                          with your class!
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead className="border-b border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950/60 text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                              <tr>
                                <th className="py-3 pl-5 pr-3">Student</th>
                                <th className="py-3 px-3">Skills (R / L / G)</th>
                                <th className="py-3 px-3">Writing</th>
                                <th className="py-3 px-3">Overall</th>
                                <th className="py-3 pl-3 pr-5 text-right">
                                  Essays
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-navy-400/25 dark:divide-navy-800">
                              {selectedRoom.students.map((st, idx) => (
                                <tr
                                  key={st.id}
                                  className="hover:bg-navy-200/25 dark:hover:bg-navy-800/40"
                                >
                                  <td className="py-3.5 pl-5 pr-3">
                                    <div className="font-bold text-navy-950 dark:text-slate-100">
                                      #{idx + 1} {st.first_name} {st.last_name}
                                    </div>
                                    <div className="text-xs text-navy-600 dark:text-navy-400">
                                      @{st.username} • 🔥 {st.streak_days}d
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-3">
                                    <div className="flex flex-wrap gap-1.5 text-[11px] font-bold tabular-nums">
                                      <span className="inline-flex items-center gap-1 rounded bg-navy-200/60 dark:bg-navy-800 px-2 py-0.5">
                                        <BookOpen className="h-3 w-3 text-brand-blue" />
                                        {st.skills.Reading.attempts > 0
                                          ? `${st.skills.Reading.accuracy}%`
                                          : "—"}
                                      </span>
                                      <span className="inline-flex items-center gap-1 rounded bg-navy-200/60 dark:bg-navy-800 px-2 py-0.5">
                                        <Headphones className="h-3 w-3 text-brand-teal" />
                                        {st.skills.Listening.attempts > 0
                                          ? `${st.skills.Listening.accuracy}%`
                                          : "—"}
                                      </span>
                                      <span className="inline-flex items-center gap-1 rounded bg-navy-200/60 dark:bg-navy-800 px-2 py-0.5">
                                        <FileText className="h-3 w-3 text-brand-amber" />
                                        {st.skills.Grammar.attempts > 0
                                          ? `${st.skills.Grammar.accuracy}%`
                                          : "—"}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-3 text-xs font-bold tabular-nums">
                                    {st.writing_count > 0 ? (
                                      <span className="text-brand-teal">
                                        Band {st.average_writing_band} ({st.writing_count})
                                      </span>
                                    ) : (
                                      <span className="text-navy-600 dark:text-navy-400">
                                        0 essays
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-3 tabular-nums">
                                    <div className="font-extrabold text-brand-emerald">
                                      {st.average_accuracy.toFixed(1)}%
                                    </div>
                                    <div className="text-[11px] text-navy-600 dark:text-navy-400">
                                      {st.tests_completed} tests • {st.weighted_score} pts
                                    </div>
                                  </td>
                                  <td className="py-3.5 pl-3 pr-5 text-right">
                                    <button
                                      type="button"
                                      onClick={() => setInspectStudent(st)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-navy-400/50 dark:border-navy-800 px-2.5 py-1.5 text-xs font-bold hover:border-brand-teal hover:text-brand-teal"
                                    >
                                      <PenTool className="h-3.5 w-3.5" />
                                      Inspect
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Assign Homework Form */}
                      <form
                        onSubmit={handleCreateAssignment}
                        className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-5 space-y-3"
                      >
                        <h3 className="text-sm font-extrabold">
                          Assign New Mock Homework
                        </h3>
                        <input
                          type="text"
                          required
                          value={hwTitle}
                          onChange={(e) => setHwTitle(e.target.value)}
                          placeholder="Homework title (e.g. Friday CEFR B2 Reading Drill)"
                          className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3.5 py-2.5 text-sm"
                        />
                        <div className="grid gap-2.5 sm:grid-cols-5">
                          <select
                            value={hwExamType}
                            onChange={(e) => {
                              const next = e.target.value as ExamType;
                              setHwExamType(next);
                              setHwLevel(next === "IELTS" ? "Academic" : "B2");
                            }}
                            className="rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-bold"
                          >
                            <option value="CEFR">CEFR</option>
                            <option value="IELTS">IELTS</option>
                          </select>
                          <select
                            value={hwLevel}
                            onChange={(e) =>
                              setHwLevel(e.target.value as ExamLevel)
                            }
                            className="rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-bold"
                          >
                            {hwExamType === "IELTS" ? (
                              <>
                                <option value="Academic">Academic</option>
                                <option value="General">General</option>
                              </>
                            ) : (
                              <>
                                <option value="A2">A2</option>
                                <option value="B1">B1</option>
                                <option value="B2">B2</option>
                                <option value="C1">C1</option>
                              </>
                            )}
                          </select>
                          <select
                            value={hwSkill}
                            onChange={(e) =>
                              setHwSkill(e.target.value as ExamSkill)
                            }
                            className="rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-bold"
                          >
                            <option value="Reading">Reading</option>
                            <option value="Listening">Listening</option>
                            <option value="Grammar">Grammar</option>
                          </select>
                          <select
                            value={hwCount}
                            onChange={(e) =>
                              setHwCount(Number(e.target.value) as 10 | 20 | 40)
                            }
                            className="rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-bold"
                          >
                            <option value={10}>10 Qs</option>
                            <option value={20}>20 Qs</option>
                            <option value={40}>40 Qs</option>
                          </select>
                          <input
                            type="date"
                            value={hwDueDate}
                            onChange={(e) => setHwDueDate(e.target.value)}
                            className="rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs font-bold"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={hwTopic}
                            onChange={(e) => setHwTopic(e.target.value)}
                            placeholder="Topic (Random, Technology, Environment...)"
                            className="flex-1 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-3 py-2 text-xs"
                          />
                          <button
                            type="submit"
                            disabled={creatingHw}
                            className="rounded-xl bg-brand-teal px-5 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
                          >
                            {creatingHw ? "Assigning..." : "Assign Homework"}
                          </button>
                        </div>
                      </form>

                      {/* Assignments List */}
                      <div className="space-y-2.5">
                        {selectedRoom.assignments.map((a) => (
                          <div
                            key={a.id}
                            className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-4 flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <h4 className="text-sm font-extrabold">
                                {a.title}
                              </h4>
                              <p className="text-xs text-navy-600 dark:text-navy-400 mt-0.5">
                                {a.exam_type} {a.level} • {a.skill} • {a.topic}{" "}
                                • {a.question_count} Qs
                              </p>
                            </div>
                            {a.due_date && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-brand-amber/15 px-2.5 py-1 text-xs font-bold text-brand-amber tabular-nums">
                                <Calendar className="h-3.5 w-3.5" />
                                Due {a.due_date}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-navy-400/50 dark:border-navy-800 p-12 text-center text-sm text-navy-600 dark:text-navy-400">
                  Select or create a group on the left to monitor students.
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* INSPECT STUDENT WRITING MODAL */}
      {inspectStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-panel space-y-4">
            <div className="flex items-center justify-between border-b border-navy-400/30 dark:border-navy-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold">
                  {inspectStudent.first_name} {inspectStudent.last_name} (@
                  {inspectStudent.username})
                </h3>
                <p className="text-xs text-navy-600 dark:text-navy-400">
                  Recent Graded Writing Submissions ({inspectStudent.writing_count})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectStudent(null)}
                className="text-navy-600 dark:text-navy-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {inspectStudent.recent_writings.length === 0 ? (
              <p className="py-8 text-center text-sm text-navy-600 dark:text-navy-400">
                This student has not submitted any Writing essays yet.
              </p>
            ) : (
              <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
                {inspectStudent.recent_writings.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/20 dark:bg-navy-950 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold">
                        {w.prompt_title}
                      </span>
                      <span className="rounded-lg bg-brand-teal/15 px-2.5 py-0.5 text-xs font-extrabold text-brand-teal">
                        {w.overall_score}
                      </span>
                    </div>
                    <p className="text-[11px] text-navy-600 dark:text-navy-400 tabular-nums">
                      {w.word_count} words •{" "}
                      {new Date(w.created_at).toLocaleDateString()}
                    </p>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-navy-950 dark:text-slate-200 border-t border-navy-400/25 dark:border-navy-800 pt-2">
                      {w.essay_text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
