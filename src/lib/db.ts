import crypto from "crypto";
import type {
  ClassroomAssignmentRecord,
  ClassroomRecord,
  ClassroomStudentSummary,
  ExamLevel,
  ExamSkill,
  ExamType,
  GeneratedTestRecord,
  LeaderboardEntry,
  QuestionReportRecord,
  QuestionType,
  SavedVocabularyRecord,
  SkillBreakdown,
  SpeakingEvaluation,
  SpeakingPartType,
  SpeakingSubmissionRecord,
  StudentClassroomView,
  TeacherClassroomView,
  TestAttemptRecord,
  TestQuestion,
  TestResultRecord,
  UserAnalytics,
  UserRecord,
  UserRole,
  WritingEvaluation,
  WritingSubmissionRecord,
  WritingTaskType,
} from "@/types";
import { hashPassword } from "./auth";
import { generateFallbackTestContent } from "./fallback-tests";
import {
  estimateUserOverallLevel,
  isQuestionAnswerCorrect,
} from "./scoring";
import { getSupabaseAdmin } from "./supabase";

interface PasswordResetOtpRecord {
  id: string;
  user_id: string;
  code: string;
  expires_at: string;
  used: boolean;
  created_at: string;
}

interface ClassroomMemberRecord {
  id: string;
  classroom_id: string;
  student_id: string;
  joined_at: string;
}

interface DemoStore {
  users: UserRecord[];
  tests: GeneratedTestRecord[];
  results: TestResultRecord[];
  reports: QuestionReportRecord[];
  attempts: TestAttemptRecord[];
  vocabulary: SavedVocabularyRecord[];
  resetOtps: PasswordResetOtpRecord[];
  writings: WritingSubmissionRecord[];
  classrooms: ClassroomRecord[];
  classroomMembers: ClassroomMemberRecord[];
  classroomAssignments: ClassroomAssignmentRecord[];
  speakings: SpeakingSubmissionRecord[];
}

declare global {
  // eslint-disable-next-line no-var
  var __cefrProDemoStore: DemoStore | undefined;
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialDemoStore(): DemoStore {
  const now = new Date();
  const daysAgo = (d: number) =>
    new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

  const adminId = "00000000-0000-4000-8000-000000000001";
  const studentId = "00000000-0000-4000-8000-000000000002";
  const azizaId = "00000000-0000-4000-8000-000000000003";
  const jasurId = "00000000-0000-4000-8000-000000000004";
  const madinaId = "00000000-0000-4000-8000-000000000005";

  const seedTech = generateFallbackTestContent({
    examType: "CEFR",
    level: "B2",
    skill: "Reading",
    topic: "Technology",
    questionCount: 10,
  });
  const seedEnv = generateFallbackTestContent({
    examType: "IELTS",
    level: "Academic",
    skill: "Reading",
    topic: "Environment",
    questionCount: 10,
  });
  const seedList = generateFallbackTestContent({
    examType: "CEFR",
    level: "B2",
    skill: "Listening",
    topic: "Education & Research",
    questionCount: 10,
  });
  const seedGram = generateFallbackTestContent({
    examType: "CEFR",
    level: "C1",
    skill: "Grammar",
    topic: "Academic Grammar & Vocabulary",
    questionCount: 10,
  });

  const test1Id = "10000000-0000-4000-8000-000000000001";
  const test2Id = "10000000-0000-4000-8000-000000000002";
  const test3Id = "10000000-0000-4000-8000-000000000003";
  const test4Id = "10000000-0000-4000-8000-000000000004";

  const tests: GeneratedTestRecord[] = [
    {
      id: test1Id,
      exam_type: "CEFR",
      level: "B2",
      skill: "Reading",
      topic: seedTech.topic,
      question_count: seedTech.questions.length,
      passage_or_transcript: seedTech.passage_or_transcript,
      audio_url: null,
      questions_json: seedTech.questions,
      is_reported: false,
      status: "verified",
      created_at: daysAgo(5),
    },
    {
      id: test2Id,
      exam_type: "IELTS",
      level: "Academic",
      skill: "Reading",
      topic: seedEnv.topic,
      question_count: seedEnv.questions.length,
      passage_or_transcript: seedEnv.passage_or_transcript,
      audio_url: null,
      questions_json: seedEnv.questions,
      is_reported: true,
      status: "active",
      created_at: daysAgo(3),
    },
    {
      id: test3Id,
      exam_type: "CEFR",
      level: "B2",
      skill: "Listening",
      topic: seedList.topic,
      question_count: seedList.questions.length,
      passage_or_transcript: seedList.passage_or_transcript,
      audio_url: null,
      questions_json: seedList.questions,
      is_reported: false,
      status: "verified",
      created_at: daysAgo(2),
    },
    {
      id: test4Id,
      exam_type: "CEFR",
      level: "C1",
      skill: "Grammar",
      topic: seedGram.topic,
      question_count: seedGram.questions.length,
      passage_or_transcript: seedGram.passage_or_transcript,
      audio_url: null,
      questions_json: seedGram.questions,
      is_reported: false,
      status: "verified",
      created_at: daysAgo(1),
    },
  ];

  const users: UserRecord[] = [
    {
      id: adminId,
      first_name: "Admin",
      last_name: "CefrPro",
      username: "admin",
      password_hash: hashPassword(process.env.ADMIN_SEED_PASSWORD || "Admin123!"),
      telegram_username: "@cefrpro_admin",
      role: "admin",
      is_banned: false,
      weighted_score: 64,
      average_accuracy: 91,
      tests_completed: 3,
      daily_generations_count: 0,
      last_generation_date: getTodayDateString(),
      last_active_at: now.toISOString(),
      created_at: daysAgo(14),
    },
    {
      id: madinaId,
      first_name: "Madina",
      last_name: "Karimova",
      username: "madina_c1",
      password_hash: hashPassword("Student123!"),
      telegram_username: "@madina_eng",
      role: "student",
      is_banned: false,
      weighted_score: 78,
      average_accuracy: 88,
      tests_completed: 4,
      daily_generations_count: 1,
      last_generation_date: getTodayDateString(),
      last_active_at: daysAgo(0),
      created_at: daysAgo(10),
    },
    {
      id: jasurId,
      first_name: "Jasur",
      last_name: "Toshmatov",
      username: "jasur_ielts",
      password_hash: hashPassword("Student123!"),
      telegram_username: "@jasur_dev",
      role: "student",
      is_banned: false,
      weighted_score: 62,
      average_accuracy: 81,
      tests_completed: 3,
      daily_generations_count: 2,
      last_generation_date: getTodayDateString(),
      last_active_at: daysAgo(1),
      created_at: daysAgo(8),
    },
    {
      id: azizaId,
      first_name: "Aziza",
      last_name: "Rustamova",
      username: "aziza_b2",
      password_hash: hashPassword("Student123!"),
      telegram_username: "@aziza_study",
      role: "student",
      is_banned: false,
      weighted_score: 48,
      average_accuracy: 76,
      tests_completed: 3,
      daily_generations_count: 0,
      last_generation_date: getTodayDateString(),
      last_active_at: daysAgo(2),
      created_at: daysAgo(6),
    },
    {
      id: studentId,
      first_name: "Sardor",
      last_name: "Alimov",
      username: "student",
      password_hash: hashPassword("Student123!"),
      telegram_username: "@sardor_cefr",
      role: "student",
      is_banned: false,
      weighted_score: 34,
      average_accuracy: 75,
      tests_completed: 2,
      daily_generations_count: 0,
      last_generation_date: getTodayDateString(),
      last_active_at: now.toISOString(),
      created_at: daysAgo(4),
    },
  ];

  const results: TestResultRecord[] = [
    {
      id: "20000000-0000-4000-8000-000000000001",
      user_id: madinaId,
      test_id: test2Id,
      user_answers: {},
      correct_answers: 9,
      total_questions: 10,
      accuracy: 90,
      earned_points: 27,
      estimated_grade: "IELTS Band 8.0",
      is_first_attempt: true,
      time_spent_seconds: 620,
      created_at: daysAgo(0),
    },
    {
      id: "20000000-0000-4000-8000-000000000002",
      user_id: madinaId,
      test_id: test4Id,
      user_answers: {},
      correct_answers: 9,
      total_questions: 10,
      accuracy: 90,
      earned_points: 27,
      estimated_grade: "CEFR C1 (68/75)",
      is_first_attempt: true,
      time_spent_seconds: 510,
      created_at: daysAgo(1),
    },
    {
      id: "20000000-0000-4000-8000-000000000003",
      user_id: jasurId,
      test_id: test2Id,
      user_answers: {},
      correct_answers: 8,
      total_questions: 10,
      accuracy: 80,
      earned_points: 24,
      estimated_grade: "IELTS Band 7.5",
      is_first_attempt: true,
      time_spent_seconds: 710,
      created_at: daysAgo(0),
    },
    {
      id: "20000000-0000-4000-8000-000000000004",
      user_id: jasurId,
      test_id: test3Id,
      user_answers: {},
      correct_answers: 8,
      total_questions: 10,
      accuracy: 80,
      earned_points: 16,
      estimated_grade: "CEFR B2 (60/75)",
      is_first_attempt: true,
      time_spent_seconds: 590,
      created_at: daysAgo(3),
    },
    {
      id: "20000000-0000-4000-8000-000000000005",
      user_id: azizaId,
      test_id: test1Id,
      user_answers: {},
      correct_answers: 8,
      total_questions: 10,
      accuracy: 80,
      earned_points: 16,
      estimated_grade: "CEFR B2 (60/75)",
      is_first_attempt: true,
      time_spent_seconds: 680,
      created_at: daysAgo(2),
    },
    {
      id: "20000000-0000-4000-8000-000000000006",
      user_id: studentId,
      test_id: test1Id,
      user_answers: { "1": "1", "2": "1", "3": "1", "4": "0", "5": "quantization", "6": "1", "7": "1", "8": "2" },
      correct_answers: 8,
      total_questions: 10,
      accuracy: 80,
      earned_points: 16,
      estimated_grade: "CEFR B2 (60/75)",
      is_first_attempt: true,
      time_spent_seconds: 540,
      created_at: daysAgo(1),
    },
    {
      id: "20000000-0000-4000-8000-000000000007",
      user_id: studentId,
      test_id: test3Id,
      user_answers: { "1": "2", "2": "two", "3": "1", "4": "2", "5": "1", "6": "2", "7": "ten" },
      correct_answers: 7,
      total_questions: 10,
      accuracy: 70,
      earned_points: 14,
      estimated_grade: "CEFR B2 (53/75)",
      is_first_attempt: true,
      time_spent_seconds: 640,
      created_at: daysAgo(0),
    },
  ];

  const reports: QuestionReportRecord[] = [
    {
      id: "30000000-0000-4000-8000-000000000001",
      test_id: test2Id,
      question_index: 9,
      user_id: jasurId,
      username: "jasur_ielts",
      reason: "Ambiguous wording between Not Given and False in Q9",
      status: "open",
      created_at: daysAgo(1),
    },
  ];

  return {
    users,
    tests,
    results,
    reports,
    attempts: [],
    vocabulary: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        user_id: studentId,
        word: "mitigate",
        translation_uz: "yumshatmoq, salbiy ta’sirni kamaytirmoq",
        context_sentence:
          "Coastal wetlands are planted to mitigate the impact of storm surges.",
        created_at: daysAgo(1),
      },
      {
        id: "40000000-0000-4000-8000-000000000002",
        user_id: studentId,
        word: "permeable",
        translation_uz: "suv yoki havo o‘tkazuvchi",
        context_sentence:
          "Sponge cities weave permeable pavements into dense metropolitan districts.",
        created_at: daysAgo(0),
      },
    ],
    resetOtps: [],
    writings: [],
    classrooms: [
      {
        id: "50000000-0000-4000-8000-000000000001",
        teacher_id: adminId,
        name: "CEFR B2 Morning Group",
        target_level: "CEFR B2",
        join_code: "CEFR-2026",
        created_at: daysAgo(5),
      },
    ],
    classroomMembers: [
      {
        id: "51000000-0000-4000-8000-000000000001",
        classroom_id: "50000000-0000-4000-8000-000000000001",
        student_id: studentId,
        joined_at: daysAgo(4),
      },
      {
        id: "51000000-0000-4000-8000-000000000002",
        classroom_id: "50000000-0000-4000-8000-000000000001",
        student_id: azizaId,
        joined_at: daysAgo(4),
      },
    ],
    classroomAssignments: [
      {
        id: "52000000-0000-4000-8000-000000000001",
        classroom_id: "50000000-0000-4000-8000-000000000001",
        title: "Weekly B2 Reading Practice (Environment)",
        exam_type: "CEFR",
        level: "B2",
        skill: "Reading",
        topic: "Environment",
        question_count: 10,
        due_date: new Date(now.getTime() + 3 * 86400000)
          .toISOString()
          .slice(0, 10),
        created_at: daysAgo(1),
      },
    ],
    speakings: [],
  };
}

function getDemoStore(): DemoStore {
  if (!globalThis.__cefrProDemoStore) {
    globalThis.__cefrProDemoStore = createInitialDemoStore();
  }
  return globalThis.__cefrProDemoStore;
}

// ============================================================================
// USER OPERATIONS
// ============================================================================

export async function findUserByUsername(
  username: string
): Promise<UserRecord | null> {
  const normalized = username.trim().toLowerCase();
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("users")
      .select("*")
      .ilike("username", normalized)
      .maybeSingle();
    if (error) {
      console.error("Supabase findUserByUsername error:", error);
      return null;
    }
    return (data as UserRecord | null) ?? null;
  }

  const store = getDemoStore();
  return (
    store.users.find((u) => u.username.toLowerCase() === normalized) ?? null
  );
}

export async function findUserById(
  id: string,
  fallbackSession?: {
    role: UserRole;
    first_name?: string;
    last_name?: string;
    username?: string;
  }
): Promise<UserRecord | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) return null;
    return (data as UserRecord | null) ?? null;
  }

  const store = getDemoStore();
  const existing = store.users.find((u) => u.id === id);
  if (existing) return existing;

  // On Vercel serverless cold-starts without Supabase, reconstruct signed-in demo user from verified HMAC session
  if (fallbackSession) {
    const now = new Date().toISOString();
    const reconstructed: UserRecord = {
      id,
      first_name: fallbackSession.first_name || "Student",
      last_name: fallbackSession.last_name || "",
      username: fallbackSession.username || `user_${id.slice(0, 6)}`,
      password_hash: "",
      telegram_username: null,
      role: fallbackSession.role,
      is_banned: false,
      weighted_score: 0,
      average_accuracy: 0,
      tests_completed: 0,
      daily_generations_count: 0,
      last_generation_date: getTodayDateString(),
      last_active_at: now,
      created_at: now,
    };
    store.users.push(reconstructed);
    return reconstructed;
  }

  return null;
}

export async function createUser(input: {
  first_name: string;
  last_name: string;
  username: string;
  password: string;
  telegram_username?: string;
  role?: UserRole;
}): Promise<UserRecord> {
  const normalizedUsername = input.username.trim().toLowerCase();
  const passwordHash = hashPassword(input.password);
  const cleanTelegram = input.telegram_username?.trim()
    ? input.telegram_username.trim().startsWith("@")
      ? input.telegram_username.trim()
      : `@${input.telegram_username.trim()}`
    : null;

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("users")
      .insert({
        first_name: input.first_name.trim(),
        last_name: input.last_name.trim(),
        username: normalizedUsername,
        password_hash: passwordHash,
        telegram_username: cleanTelegram,
        role: input.role ?? "student",
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return data as UserRecord;
  }

  const store = getDemoStore();
  const now = new Date().toISOString();
  const record: UserRecord = {
    id: crypto.randomUUID(),
    first_name: input.first_name.trim(),
    last_name: input.last_name.trim(),
    username: normalizedUsername,
    password_hash: passwordHash,
    telegram_username: cleanTelegram,
    role: input.role ?? "student",
    is_banned: false,
    weighted_score: 0,
    average_accuracy: 0,
    tests_completed: 0,
    daily_generations_count: 0,
    last_generation_date: getTodayDateString(),
    last_active_at: now,
    created_at: now,
  };
  store.users.push(record);
  return record;
}

export async function touchUserActivity(userId: string): Promise<void> {
  const now = new Date().toISOString();
  const sb = getSupabaseAdmin();
  if (sb) {
    await sb.from("users").update({ last_active_at: now }).eq("id", userId);
    return;
  }
  const user = getDemoStore().users.find((u) => u.id === userId);
  if (user) user.last_active_at = now;
}

export function getEffectiveDailyGenerations(user: UserRecord): number {
  const today = getTodayDateString();
  if (user.last_generation_date !== today) return 0;
  return user.daily_generations_count;
}

export async function incrementUserDailyGeneration(
  user: UserRecord
): Promise<number> {
  const today = getTodayDateString();
  const nextCount = getEffectiveDailyGenerations(user) + 1;
  const sb = getSupabaseAdmin();
  if (sb) {
    await sb
      .from("users")
      .update({
        daily_generations_count: nextCount,
        last_generation_date: today,
        last_active_at: new Date().toISOString(),
      })
      .eq("id", user.id);
    return nextCount;
  }

  const target = getDemoStore().users.find((u) => u.id === user.id);
  if (target) {
    target.daily_generations_count = nextCount;
    target.last_generation_date = today;
    target.last_active_at = new Date().toISOString();
  }
  return nextCount;
}

export async function listAllUsers(): Promise<UserRecord[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("users")
      .select("*")
      .order("weighted_score", { ascending: false });
    if (error) return [];
    return (data as UserRecord[]) ?? [];
  }

  return [...getDemoStore().users].sort(
    (a, b) => b.weighted_score - a.weighted_score
  );
}

export async function adminUpdateUser(
  userId: string,
  action: "toggle_ban" | "reset_password" | "delete" | "toggle_teacher" | "toggle_pro",
  newPassword?: string
): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseAdmin();
  if (sb) {
    if (action === "delete") {
      const { error } = await sb.from("users").delete().eq("id", userId);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    if (action === "reset_password") {
      if (!newPassword || newPassword.length < 6) {
        return { ok: false, error: "Password must be at least 6 characters" };
      }
      const { error } = await sb
        .from("users")
        .update({ password_hash: hashPassword(newPassword) })
        .eq("id", userId);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    const existing = await findUserById(userId);
    if (!existing) return { ok: false, error: "User not found" };
    if (action === "toggle_teacher") {
      const nextRole: UserRole =
        existing.role === "teacher" ? "student" : "teacher";
      const { error } = await sb
        .from("users")
        .update({ role: nextRole })
        .eq("id", userId);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    if (action === "toggle_pro") {
      const currentlyPro = isUserProActive(existing);
      const nextPlan = currentlyPro ? "free" : "pro";
      const expiresAt = currentlyPro
        ? null
        : new Date(Date.now() + 30 * 86400000).toISOString();
      const { error } = await sb
        .from("users")
        .update({ plan: nextPlan, plan_expires_at: expiresAt })
        .eq("id", userId);
      if (!error && nextPlan === "pro") {
        await sb.from("payments").insert({
          user_id: userId,
          provider: "manual",
          amount_uzs: 49000,
          plan: "pro",
          status: "paid",
        });
      }
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    const { error } = await sb
      .from("users")
      .update({ is_banned: !existing.is_banned })
      .eq("id", userId);
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  const store = getDemoStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx === -1) return { ok: false, error: "User not found" };

  if (action === "delete") {
    store.users.splice(idx, 1);
    store.results = store.results.filter((r) => r.user_id !== userId);
    return { ok: true };
  }
  if (action === "reset_password") {
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters" };
    }
    store.users[idx].password_hash = hashPassword(newPassword);
    return { ok: true };
  }
  if (action === "toggle_teacher") {
    store.users[idx].role =
      store.users[idx].role === "teacher" ? "student" : "teacher";
    return { ok: true };
  }
  if (action === "toggle_pro") {
    const currentlyPro = isUserProActive(store.users[idx]);
    store.users[idx].plan = currentlyPro ? "free" : "pro";
    store.users[idx].plan_expires_at = currentlyPro
      ? null
      : new Date(Date.now() + 30 * 86400000).toISOString();
    return { ok: true };
  }
  store.users[idx].is_banned = !store.users[idx].is_banned;
  return { ok: true };
}

// ============================================================================
// GENERATED TESTS (SHARED TEST BANK)
// ============================================================================

export async function findUnattemptedSharedTest(params: {
  userId: string;
  examType: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  questionCount: number;
}): Promise<GeneratedTestRecord | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    // Prefer unlimited PostgreSQL NOT EXISTS RPC (prioritizes verified tests)
    const { data: rpcData, error: rpcError } = await sb.rpc(
      "get_unattempted_test",
      {
        p_user_id: params.userId,
        p_exam_type: params.examType,
        p_level: params.level,
        p_skill: params.skill,
        p_topic: params.topic,
        p_question_count: params.questionCount,
      }
    );
    if (!rpcError && Array.isArray(rpcData)) {
      return (rpcData[0] as GeneratedTestRecord | undefined) ?? null;
    }

    // Graceful fallback if SQL RPC has not been applied yet
    const { data: userResults } = await sb
      .from("test_results")
      .select("test_id")
      .eq("user_id", params.userId);
    const completedIds = new Set(
      (userResults ?? []).map((r: { test_id: string }) => r.test_id)
    );

    let query = sb
      .from("generated_tests")
      .select("*")
      .eq("exam_type", params.examType)
      .eq("level", params.level)
      .eq("skill", params.skill)
      .eq("question_count", params.questionCount)
      .eq("is_reported", false)
      .neq("status", "archived")
      .order("created_at", { ascending: false })
      .limit(100);

    if (params.topic !== "Random") {
      query = query.ilike("topic", params.topic);
    }

    const { data: candidates } = await query;
    const match = (candidates as GeneratedTestRecord[] | null)?.find(
      (t) => !completedIds.has(t.id)
    );
    return match ?? null;
  }

  const store = getDemoStore();
  const completedIds = new Set(
    store.results
      .filter((r) => r.user_id === params.userId)
      .map((r) => r.test_id)
  );

  const match = store.tests.find(
    (t) =>
      t.exam_type === params.examType &&
      t.level === params.level &&
      t.skill === params.skill &&
      t.question_count === params.questionCount &&
      !t.is_reported &&
      t.status !== "archived" &&
      (params.topic === "Random" ||
        t.topic.toLowerCase() === params.topic.toLowerCase()) &&
      !completedIds.has(t.id)
  );

  return match ?? null;
}

function slugifyTopic(topic: string): string {
  const cleaned = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "random";
}

function unslugifyTopic(slug: string): string {
  if (!slug || slug === "random") return "Random";
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

function encodeDemoTestId(params: {
  exam_type: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  question_count: number;
}): string {
  // Strictly URL-safe [a-z0-9-] slug so Next.js/Vercel never mangles percent-encoding
  return `demo-${params.exam_type.toLowerCase()}-${params.level.toLowerCase()}-${params.skill.toLowerCase()}-${params.question_count}-${slugifyTopic(params.topic)}`;
}

const LEVEL_LOOKUP: Record<string, ExamLevel> = {
  a2: "A2",
  b1: "B1",
  b2: "B2",
  c1: "C1",
  academic: "Academic",
  general: "General",
};

const SKILL_LOOKUP: Record<string, ExamSkill> = {
  reading: "Reading",
  listening: "Listening",
  grammar: "Grammar",
};

function reconstructDemoTestFromId(id: string): GeneratedTestRecord | null {
  let exam_type: ExamType | undefined;
  let level: ExamLevel | undefined;
  let skill: ExamSkill | undefined;
  let question_count = 10;
  let topic = "Random";

  if (id.startsWith("demo-")) {
    const parts = id.split("-");
    // demo - examType - level - skill - count - ...topicSlug
    if (parts.length < 6) return null;
    const rawExam = parts[1].toUpperCase();
    if (rawExam === "CEFR" || rawExam === "IELTS") {
      exam_type = rawExam;
    }
    level = LEVEL_LOOKUP[parts[2].toLowerCase()];
    skill = SKILL_LOOKUP[parts[3].toLowerCase()];
    question_count = Number(parts[4]) || 10;
    topic = unslugifyTopic(parts.slice(5).join("-"));
  } else if (id.startsWith("demo__")) {
    const parts = id.split("__");
    if (parts.length < 6) return null;
    const rawExam = parts[1].toUpperCase();
    if (rawExam === "CEFR" || rawExam === "IELTS") {
      exam_type = rawExam;
    }
    level = LEVEL_LOOKUP[parts[2].toLowerCase()];
    skill = SKILL_LOOKUP[parts[3].toLowerCase()];
    question_count = Number(parts[4]) || 10;
    try {
      topic = decodeURIComponent(parts.slice(5).join("__")) || "Random";
    } catch {
      topic = "Random";
    }
  } else {
    return null;
  }

  if (!exam_type || !level || !skill) {
    return null;
  }

  const content = generateFallbackTestContent({
    examType: exam_type,
    level,
    skill,
    topic,
    questionCount: question_count,
  });

  return {
    id,
    exam_type,
    level,
    skill,
    topic: content.topic,
    question_count: content.questions.length,
    passage_or_transcript: content.passage_or_transcript,
    audio_url: null,
    questions_json: content.questions,
    is_reported: false,
    status: "active",
    created_at: new Date().toISOString(),
  };
}

export async function createGeneratedTest(input: {
  exam_type: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  passage_or_transcript: string;
  audio_url?: string | null;
  questions_json: TestQuestion[];
}): Promise<GeneratedTestRecord> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("generated_tests")
      .insert({
        exam_type: input.exam_type,
        level: input.level,
        skill: input.skill,
        topic: input.topic,
        question_count: input.questions_json.length,
        passage_or_transcript: input.passage_or_transcript,
        audio_url: input.audio_url ?? null,
        questions_json: input.questions_json,
        is_reported: false,
        status: "active",
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as GeneratedTestRecord;
  }

  // Deterministic ID in demo mode ensures serverless lambdas on Vercel always resolve the exact same test
  const demoId = encodeDemoTestId({
    exam_type: input.exam_type,
    level: input.level,
    skill: input.skill,
    topic: input.topic,
    question_count: input.questions_json.length,
  });

  const record: GeneratedTestRecord = {
    id: demoId,
    exam_type: input.exam_type,
    level: input.level,
    skill: input.skill,
    topic: input.topic,
    question_count: input.questions_json.length,
    passage_or_transcript: input.passage_or_transcript,
    audio_url: input.audio_url ?? null,
    questions_json: input.questions_json,
    is_reported: false,
    status: "active",
    created_at: new Date().toISOString(),
  };
  const store = getDemoStore();
  store.tests = [record, ...store.tests.filter((t) => t.id !== demoId)];
  return record;
}

export async function getTestById(
  id: string
): Promise<GeneratedTestRecord | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("generated_tests")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) return null;
    return (data as GeneratedTestRecord | null) ?? null;
  }

  const store = getDemoStore();
  const existing = store.tests.find((t) => t.id === id);
  if (existing) return existing;

  const reconstructed = reconstructDemoTestFromId(id);
  if (reconstructed) {
    store.tests.unshift(reconstructed);
    return reconstructed;
  }

  return null;
}

export async function deleteTestById(id: string): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("generated_tests").delete().eq("id", id);
    return !error;
  }

  const store = getDemoStore();
  const before = store.tests.length;
  store.tests = store.tests.filter((t) => t.id !== id);
  store.reports = store.reports.filter((r) => r.test_id !== id);
  return store.tests.length < before;
}

export async function updateTestQuestionAndVerify(params: {
  testId: string;
  questionIndex: number;
  updatedQuestion: Partial<TestQuestion>;
  markVerified?: boolean;
  reportId?: string;
}): Promise<{ ok: boolean; test?: GeneratedTestRecord; error?: string }> {
  const existing = await getTestById(params.testId);
  if (!existing) {
    return { ok: false, error: "Test not found" };
  }

  const idx = existing.questions_json.findIndex(
    (q) => q.id === params.questionIndex
  );
  if (idx === -1) {
    return { ok: false, error: `Question #${params.questionIndex} not found` };
  }

  const current = existing.questions_json[idx];
  const merged: TestQuestion = {
    ...current,
    ...params.updatedQuestion,
    id: current.id,
  };

  if (merged.type !== "gap_fill" && merged.options.length > 0) {
    const safeOptIdx = Math.min(
      Math.max(0, merged.correct_option_index),
      merged.options.length - 1
    );
    merged.correct_option_index = safeOptIdx;
    merged.correct_answer_text =
      merged.options[safeOptIdx] ?? merged.correct_answer_text;
  }

  const updatedQuestions = [...existing.questions_json];
  updatedQuestions[idx] = merged;
  const nextStatus = params.markVerified ? "verified" : existing.status;

  const sb = getSupabaseAdmin();
  if (sb) {
    if (params.reportId) {
      await sb
        .from("question_reports")
        .update({ status: "fixed" })
        .eq("id", params.reportId);
    }

    const { count: openCount } = await sb
      .from("question_reports")
      .select("id", { count: "exact", head: true })
      .eq("test_id", params.testId)
      .eq("status", "open");

    const { data, error } = await sb
      .from("generated_tests")
      .update({
        questions_json: updatedQuestions,
        status: nextStatus,
        is_reported: (openCount ?? 0) > 0,
      })
      .eq("id", params.testId)
      .select("*")
      .single();

    if (error) return { ok: false, error: error.message };
    return { ok: true, test: data as GeneratedTestRecord };
  }

  const store = getDemoStore();
  if (params.reportId) {
    const rep = store.reports.find((r) => r.id === params.reportId);
    if (rep) rep.status = "fixed";
  }

  const remainingOpen = store.reports.filter(
    (r) => r.test_id === params.testId && r.status === "open"
  ).length;

  const updatedRecord: GeneratedTestRecord = {
    ...existing,
    questions_json: updatedQuestions,
    status: nextStatus,
    is_reported: remainingOpen > 0,
  };
  const testIdx = store.tests.findIndex((t) => t.id === params.testId);
  if (testIdx !== -1) {
    store.tests[testIdx] = updatedRecord;
  }
  return { ok: true, test: updatedRecord };
}

// ============================================================================
// SERVER-SIDE TEST ATTEMPTS (ANTI-CHEAT TIMER & DRAFT AUTO-SAVE)
// ============================================================================

const TIMER_GRACE_MS = 30_000;

export async function startOrResumeTestAttempt(
  userId: string,
  testId: string,
  durationSeconds: number
): Promise<{
  started_at: string;
  expires_at: string;
  remaining_seconds: number;
  draft_answers: Record<string, string>;
}> {
  const nowMs = Date.now();
  const sb = getSupabaseAdmin();

  if (sb) {
    const { data: existing } = await sb
      .from("test_attempts")
      .select("*")
      .eq("user_id", userId)
      .eq("test_id", testId)
      .eq("status", "in_progress")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing) {
      const row = existing as TestAttemptRecord;
      const remaining = Math.max(
        0,
        Math.floor((new Date(row.expires_at).getTime() - nowMs) / 1000)
      );
      if (remaining > 0) {
        return {
          started_at: row.started_at,
          expires_at: row.expires_at,
          remaining_seconds: remaining,
          draft_answers: row.draft_answers ?? {},
        };
      }
      // Close expired attempt and start a fresh one
      await sb
        .from("test_attempts")
        .update({ status: "completed" })
        .eq("id", row.id);
    }

    const startedAt = new Date(nowMs).toISOString();
    const expiresAt = new Date(nowMs + durationSeconds * 1000).toISOString();
    await sb.from("test_attempts").insert({
      user_id: userId,
      test_id: testId,
      draft_answers: {},
      started_at: startedAt,
      expires_at: expiresAt,
      status: "in_progress",
    });

    return {
      started_at: startedAt,
      expires_at: expiresAt,
      remaining_seconds: durationSeconds,
      draft_answers: {},
    };
  }

  const store = getDemoStore();
  if (!store.attempts) store.attempts = [];
  const existing = store.attempts.find(
    (a) =>
      a.user_id === userId && a.test_id === testId && a.status === "in_progress"
  );
  if (existing) {
    const remaining = Math.max(
      0,
      Math.floor((new Date(existing.expires_at).getTime() - nowMs) / 1000)
    );
    if (remaining > 0) {
      return {
        started_at: existing.started_at,
        expires_at: existing.expires_at,
        remaining_seconds: remaining,
        draft_answers: existing.draft_answers ?? {},
      };
    }
    existing.status = "completed";
  }

  const startedAt = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + durationSeconds * 1000).toISOString();
  const created: TestAttemptRecord = {
    id: crypto.randomUUID(),
    user_id: userId,
    test_id: testId,
    draft_answers: {},
    started_at: startedAt,
    expires_at: expiresAt,
    status: "in_progress",
  };
  store.attempts.unshift(created);
  return {
    started_at: startedAt,
    expires_at: expiresAt,
    remaining_seconds: durationSeconds,
    draft_answers: {},
  };
}

export async function saveTestAttemptDraft(
  userId: string,
  testId: string,
  draftAnswers: Record<string, string>
): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: existing } = await sb
      .from("test_attempts")
      .select("id")
      .eq("user_id", userId)
      .eq("test_id", testId)
      .eq("status", "in_progress")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!existing) return false;
    const { error } = await sb
      .from("test_attempts")
      .update({ draft_answers: draftAnswers })
      .eq("id", existing.id);
    return !error;
  }

  const store = getDemoStore();
  if (!store.attempts) store.attempts = [];
  const existing = store.attempts.find(
    (a) =>
      a.user_id === userId && a.test_id === testId && a.status === "in_progress"
  );
  if (!existing) return false;
  existing.draft_answers = draftAnswers;
  return true;
}

export async function finalizeTestAttempt(
  userId: string,
  testId: string,
  clientTimeSpentSeconds: number
): Promise<{ timeSpentSeconds: number; isTimedOut: boolean }> {
  const nowMs = Date.now();
  const sb = getSupabaseAdmin();

  if (sb) {
    const { data: existing } = await sb
      .from("test_attempts")
      .select("*")
      .eq("user_id", userId)
      .eq("test_id", testId)
      .eq("status", "in_progress")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!existing) {
      return { timeSpentSeconds: clientTimeSpentSeconds, isTimedOut: false };
    }

    const row = existing as TestAttemptRecord;
    await sb
      .from("test_attempts")
      .update({ status: "completed" })
      .eq("id", row.id);

    const startedMs = new Date(row.started_at).getTime();
    const expiresMs = new Date(row.expires_at).getTime();
    const serverElapsed = Math.max(0, Math.round((nowMs - startedMs) / 1000));
    const isTimedOut = nowMs > expiresMs + TIMER_GRACE_MS;

    return { timeSpentSeconds: serverElapsed, isTimedOut };
  }

  const store = getDemoStore();
  if (!store.attempts) store.attempts = [];
  const existing = store.attempts.find(
    (a) =>
      a.user_id === userId && a.test_id === testId && a.status === "in_progress"
  );
  if (!existing) {
    return { timeSpentSeconds: clientTimeSpentSeconds, isTimedOut: false };
  }

  existing.status = "completed";
  const startedMs = new Date(existing.started_at).getTime();
  const expiresMs = new Date(existing.expires_at).getTime();
  const serverElapsed = Math.max(0, Math.round((nowMs - startedMs) / 1000));
  const isTimedOut = nowMs > expiresMs + TIMER_GRACE_MS;

  return { timeSpentSeconds: serverElapsed, isTimedOut };
}

// ============================================================================
// TEST RESULTS & STATS
// ============================================================================

export async function hasUserAttemptedTest(
  userId: string,
  testId: string
): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { count } = await sb
      .from("test_results")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("test_id", testId);
    return (count ?? 0) > 0;
  }

  return getDemoStore().results.some(
    (r) => r.user_id === userId && r.test_id === testId
  );
}

export async function saveTestResultAndUpdateUser(input: {
  user_id: string;
  test_id: string;
  user_answers: Record<string, string>;
  correct_answers: number;
  total_questions: number;
  accuracy: number;
  earned_points: number;
  estimated_grade: string;
  is_first_attempt: boolean;
  time_spent_seconds: number;
}): Promise<TestResultRecord> {
  const existingUser = await findUserById(input.user_id);
  const todayStr = getTodayDateString();
  const yesterdayStr = new Date(Date.now() - 86400000)
    .toISOString()
    .slice(0, 10);
  const prevStreak = existingUser?.streak_days ?? 0;
  const lastStreakDate = existingUser?.last_streak_date ?? null;
  const nextStreak =
    lastStreakDate === todayStr
      ? Math.max(1, prevStreak)
      : lastStreakDate === yesterdayStr
      ? prevStreak + 1
      : 1;

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: inserted, error } = await sb
      .from("test_results")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);

    // Recompute user's aggregate metrics cleanly
    const { data: allUserResults } = await sb
      .from("test_results")
      .select("accuracy, earned_points")
      .eq("user_id", input.user_id);

    const rows = (allUserResults ?? []) as Array<{
      accuracy: number;
      earned_points: number;
    }>;
    const totalPoints = Number(
      rows.reduce((sum, r) => sum + Number(r.earned_points || 0), 0).toFixed(1)
    );
    const avgAcc =
      rows.length > 0
        ? Number(
            (
              rows.reduce((sum, r) => sum + Number(r.accuracy || 0), 0) /
              rows.length
            ).toFixed(1)
          )
        : 0;

    await sb
      .from("users")
      .update({
        weighted_score: totalPoints,
        average_accuracy: avgAcc,
        tests_completed: rows.length,
        streak_days: nextStreak,
        last_streak_date: todayStr,
        last_active_at: new Date().toISOString(),
      })
      .eq("id", input.user_id);

    return inserted as TestResultRecord;
  }

  const store = getDemoStore();
  const record: TestResultRecord = {
    id: crypto.randomUUID(),
    ...input,
    created_at: new Date().toISOString(),
  };
  store.results.unshift(record);

  const user = store.users.find((u) => u.id === input.user_id);
  if (user) {
    const userResults = store.results.filter((r) => r.user_id === user.id);
    user.weighted_score = Number(
      userResults.reduce((s, r) => s + r.earned_points, 0).toFixed(1)
    );
    user.average_accuracy = Number(
      (
        userResults.reduce((s, r) => s + r.accuracy, 0) /
        Math.max(1, userResults.length)
      ).toFixed(1)
    );
    user.tests_completed = userResults.length;
    user.streak_days = nextStreak;
    user.last_streak_date = todayStr;
    user.last_active_at = new Date().toISOString();
  }

  return record;
}

export async function getUserResultsWithTests(userId: string): Promise<
  Array<
    TestResultRecord & {
      test?: Pick<
        GeneratedTestRecord,
        "id" | "exam_type" | "level" | "skill" | "topic" | "question_count"
      >;
    }
  >
> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("test_results")
      .select(
        "*, generated_tests(id, exam_type, level, skill, topic, question_count)"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);

    return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
      ...(row as unknown as TestResultRecord),
      test: row.generated_tests as
        | Pick<
            GeneratedTestRecord,
            "id" | "exam_type" | "level" | "skill" | "topic" | "question_count"
          >
        | undefined,
    }));
  }

  const store = getDemoStore();
  return store.results
    .filter((r) => r.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 20)
    .map((r) => {
      const t = store.tests.find((test) => test.id === r.test_id);
      return {
        ...r,
        test: t
          ? {
              id: t.id,
              exam_type: t.exam_type,
              level: t.level,
              skill: t.skill,
              topic: t.topic,
              question_count: t.question_count,
            }
          : undefined,
      };
    });
}

export async function getLatestResultForUserAndTest(
  userId: string,
  testId: string
): Promise<TestResultRecord | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("test_results")
      .select("*")
      .eq("user_id", userId)
      .eq("test_id", testId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return (data as TestResultRecord | null) ?? null;
  }

  const matches = getDemoStore()
    .results.filter((r) => r.user_id === userId && r.test_id === testId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return matches[0] ?? null;
}

// ============================================================================
// QUESTION REPORTS & MODERATION
// ============================================================================

export async function reportTestQuestion(input: {
  test_id: string;
  question_index: number;
  user_id: string;
  reason: string;
}): Promise<QuestionReportRecord> {
  const sb = getSupabaseAdmin();
  if (sb) {
    await sb
      .from("generated_tests")
      .update({ is_reported: true })
      .eq("id", input.test_id);

    const { data, error } = await sb
      .from("question_reports")
      .insert({
        test_id: input.test_id,
        question_index: input.question_index,
        user_id: input.user_id,
        reason: input.reason.trim() || "Incorrect AI question",
        status: "open",
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as QuestionReportRecord;
  }

  const store = getDemoStore();
  const test = store.tests.find((t) => t.id === input.test_id);
  if (test) test.is_reported = true;
  const user = store.users.find((u) => u.id === input.user_id);

  const report: QuestionReportRecord = {
    id: crypto.randomUUID(),
    test_id: input.test_id,
    question_index: input.question_index,
    user_id: input.user_id,
    username: user?.username,
    reason: input.reason.trim() || "Incorrect AI question",
    status: "open",
    created_at: new Date().toISOString(),
  };
  store.reports.unshift(report);
  return report;
}

export async function listOpenReportsWithTests(): Promise<
  Array<
    QuestionReportRecord & {
      test?: Pick<
        GeneratedTestRecord,
        "id" | "exam_type" | "level" | "skill" | "topic" | "question_count"
      >;
    }
  >
> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("question_reports")
      .select(
        "*, users(username), generated_tests(id, exam_type, level, skill, topic, question_count)"
      )
      .eq("status", "open")
      .order("created_at", { ascending: false });

    return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
      ...(row as unknown as QuestionReportRecord),
      username: (row.users as { username?: string } | null)?.username,
      test: row.generated_tests as
        | Pick<
            GeneratedTestRecord,
            "id" | "exam_type" | "level" | "skill" | "topic" | "question_count"
          >
        | undefined,
    }));
  }

  const store = getDemoStore();
  return store.reports
    .filter((r) => r.status === "open")
    .map((r) => {
      const t = store.tests.find((test) => test.id === r.test_id);
      const u = store.users.find((user) => user.id === r.user_id);
      return {
        ...r,
        username: u?.username ?? r.username,
        test: t
          ? {
              id: t.id,
              exam_type: t.exam_type,
              level: t.level,
              skill: t.skill,
              topic: t.topic,
              question_count: t.question_count,
            }
          : undefined,
      };
    });
}

export async function dismissReport(reportId: string): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("question_reports")
      .update({ status: "dismissed" })
      .eq("id", reportId)
      .select("test_id")
      .maybeSingle();
    if (data?.test_id) {
      const { count } = await sb
        .from("question_reports")
        .select("id", { count: "exact", head: true })
        .eq("test_id", data.test_id)
        .eq("status", "open");
      if ((count ?? 0) === 0) {
        await sb
          .from("generated_tests")
          .update({ is_reported: false })
          .eq("id", data.test_id);
      }
    }
    return true;
  }

  const store = getDemoStore();
  const report = store.reports.find((r) => r.id === reportId);
  if (!report) return false;
  report.status = "dismissed";
  const remaining = store.reports.filter(
    (r) => r.test_id === report.test_id && r.status === "open"
  ).length;
  if (remaining === 0) {
    const test = store.tests.find((t) => t.id === report.test_id);
    if (test) test.is_reported = false;
  }
  return true;
}

// ============================================================================
// LEADERBOARD & ANALYTICS
// ============================================================================

export async function getLeaderboard(
  period: "daily" | "weekly" | "monthly" | "all" = "all"
): Promise<LeaderboardEntry[]> {
  const now = Date.now();
  const cutoffMs =
    period === "daily"
      ? now - 24 * 60 * 60 * 1000
      : period === "weekly"
      ? now - 7 * 24 * 60 * 60 * 1000
      : period === "monthly"
      ? now - 30 * 24 * 60 * 60 * 1000
      : 0;

  const users = (await listAllUsers()).filter((u) => !u.is_banned);

  if (period === "all") {
    return users
      .sort((a, b) => {
        if (b.weighted_score !== a.weighted_score) {
          return b.weighted_score - a.weighted_score;
        }
        return b.average_accuracy - a.average_accuracy;
      })
      .map((u, idx) => ({
        rank: idx + 1,
        user_id: u.id,
        first_name: u.first_name,
        last_name: u.last_name,
        username: u.username,
        weighted_score: Number(u.weighted_score.toFixed(1)),
        average_accuracy: Number(u.average_accuracy.toFixed(1)),
        tests_completed: u.tests_completed,
        estimated_level: estimateUserOverallLevel(
          u.weighted_score,
          u.average_accuracy
        ),
        last_active_at: u.last_active_at,
      }));
  }

  // Time-filtered leaderboard computed from test_results
  const cutoffIso = new Date(cutoffMs).toISOString();
  let recentResults: TestResultRecord[] = [];
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("test_results")
      .select("*")
      .gte("created_at", cutoffIso);
    recentResults = (data as TestResultRecord[]) ?? [];
  } else {
    recentResults = getDemoStore().results.filter(
      (r) => r.created_at >= cutoffIso
    );
  }

  const byUser = new Map<
    string,
    { points: number; accuracySum: number; count: number }
  >();
  for (const r of recentResults) {
    const prev = byUser.get(r.user_id) ?? {
      points: 0,
      accuracySum: 0,
      count: 0,
    };
    prev.points += r.earned_points;
    prev.accuracySum += r.accuracy;
    prev.count += 1;
    byUser.set(r.user_id, prev);
  }

  return users
    .map((u) => {
      const agg = byUser.get(u.id);
      const score = agg ? Number(agg.points.toFixed(1)) : 0;
      const acc =
        agg && agg.count > 0
          ? Number((agg.accuracySum / agg.count).toFixed(1))
          : 0;
      return {
        rank: 0,
        user_id: u.id,
        first_name: u.first_name,
        last_name: u.last_name,
        username: u.username,
        weighted_score: score,
        average_accuracy: acc,
        tests_completed: agg?.count ?? 0,
        estimated_level: estimateUserOverallLevel(score, acc),
        last_active_at: u.last_active_at,
      };
    })
    .filter((entry) => entry.tests_completed > 0)
    .sort((a, b) => {
      if (b.weighted_score !== a.weighted_score) {
        return b.weighted_score - a.weighted_score;
      }
      return b.average_accuracy - a.average_accuracy;
    })
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
}

export interface PaginatedLeaderboard {
  entries: LeaderboardEntry[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export async function getLeaderboardPaginated(
  period: "daily" | "weekly" | "monthly" | "all" = "all",
  page = 1,
  pageSize = 25
): Promise<PaginatedLeaderboard> {
  const safePage = Math.max(1, Math.floor(page));
  const safeSize = Math.max(1, Math.min(100, Math.floor(pageSize)));
  const offset = (safePage - 1) * safeSize;

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: rpcRows, error: rpcError } = await sb.rpc(
      "get_leaderboard_page",
      {
        p_period: period,
        p_limit: safeSize,
        p_offset: offset,
      }
    );

    if (!rpcError && Array.isArray(rpcRows)) {
      const rows = rpcRows as Array<{
        rank: number;
        user_id: string;
        first_name: string;
        last_name: string;
        username: string;
        weighted_score: number;
        average_accuracy: number;
        tests_completed: number;
        last_active_at: string;
        total_count: number;
      }>;
      const total = rows[0] ? Number(rows[0].total_count) : 0;
      return {
        entries: rows.map((r) => ({
          rank: Number(r.rank),
          user_id: r.user_id,
          first_name: r.first_name,
          last_name: r.last_name,
          username: r.username,
          weighted_score: Number(Number(r.weighted_score || 0).toFixed(1)),
          average_accuracy: Number(Number(r.average_accuracy || 0).toFixed(1)),
          tests_completed: Number(r.tests_completed || 0),
          estimated_level: estimateUserOverallLevel(
            Number(r.weighted_score || 0),
            Number(r.average_accuracy || 0)
          ),
          last_active_at: r.last_active_at,
        })),
        pagination: {
          page: safePage,
          pageSize: safeSize,
          total,
          totalPages: Math.max(1, Math.ceil(total / safeSize)),
        },
      };
    }
  }

  const allEntries = await getLeaderboard(period);
  const total = allEntries.length;
  return {
    entries: allEntries.slice(offset, offset + safeSize),
    pagination: {
      page: safePage,
      pageSize: safeSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeSize)),
    },
  };
}

export async function getSkillBreakdownForAllUsers(): Promise<
  Record<string, SkillBreakdown>
> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: rpcRows, error: rpcError } = await sb.rpc(
      "get_admin_skill_stats"
    );
    if (!rpcError && Array.isArray(rpcRows)) {
      const output: Record<string, SkillBreakdown> = {};
      for (const row of rpcRows as Array<{
        user_id: string;
        skill: ExamSkill;
        attempts: number;
        avg_accuracy: number;
      }>) {
        if (!output[row.user_id]) {
          output[row.user_id] = {
            Reading: { attempts: 0, accuracy: 0 },
            Listening: { attempts: 0, accuracy: 0 },
            Grammar: { attempts: 0, accuracy: 0 },
          };
        }
        if (output[row.user_id][row.skill]) {
          output[row.user_id][row.skill] = {
            attempts: Number(row.attempts || 0),
            accuracy: Number(row.avg_accuracy || 0),
          };
        }
      }
      return output;
    }
  }

  let rows: Array<{ user_id: string; accuracy: number; skill: ExamSkill }> = [];

  if (sb) {
    const { data } = await sb
      .from("test_results")
      .select("user_id, accuracy, generated_tests(skill)");
    rows = ((data ?? []) as Array<Record<string, unknown>>)
      .filter((r) => Boolean(r.generated_tests))
      .map((r) => ({
        user_id: String(r.user_id),
        accuracy: Number(r.accuracy || 0),
        skill: (r.generated_tests as { skill: ExamSkill }).skill,
      }));
  } else {
    const store = getDemoStore();
    for (const r of store.results) {
      const t = store.tests.find((test) => test.id === r.test_id);
      if (t) {
        rows.push({
          user_id: r.user_id,
          accuracy: r.accuracy,
          skill: t.skill,
        });
      }
    }
  }

  const map: Record<
    string,
    Record<ExamSkill, { attempts: number; sum: number }>
  > = {};

  for (const row of rows) {
    if (!map[row.user_id]) {
      map[row.user_id] = {
        Reading: { attempts: 0, sum: 0 },
        Listening: { attempts: 0, sum: 0 },
        Grammar: { attempts: 0, sum: 0 },
      };
    }
    const bucket = map[row.user_id][row.skill];
    if (bucket) {
      bucket.attempts += 1;
      bucket.sum += row.accuracy;
    }
  }

  const output: Record<string, SkillBreakdown> = {};
  for (const [uid, skills] of Object.entries(map)) {
    output[uid] = {
      Reading: {
        attempts: skills.Reading.attempts,
        accuracy:
          skills.Reading.attempts > 0
            ? Math.round(skills.Reading.sum / skills.Reading.attempts)
            : 0,
      },
      Listening: {
        attempts: skills.Listening.attempts,
        accuracy:
          skills.Listening.attempts > 0
            ? Math.round(skills.Listening.sum / skills.Listening.attempts)
            : 0,
      },
      Grammar: {
        attempts: skills.Grammar.attempts,
        accuracy:
          skills.Grammar.attempts > 0
            ? Math.round(skills.Grammar.sum / skills.Grammar.attempts)
            : 0,
      },
    };
  }

  return output;
}

// ============================================================================
// MISTAKES BANK, SAVED VOCABULARY & TELEGRAM PASSWORD RESET OTP
// ============================================================================

export interface MistakeItem {
  id: string;
  test_id: string;
  exam_label: string;
  topic: string;
  question: TestQuestion;
  user_answer_label: string;
  created_at: string;
}

export async function listUserMistakes(userId: string): Promise<MistakeItem[]> {
  const results = await getUserResultsWithTests(userId);
  const mistakes: MistakeItem[] = [];

  for (const res of results) {
    const test = await getTestById(res.test_id);
    if (!test) continue;

    for (const q of test.questions_json) {
      const raw = res.user_answers[String(q.id)] ?? "";
      if (!isQuestionAnswerCorrect(q, raw)) {
        let label = raw;
        if (q.type === "multi_select" && raw) {
          label = raw
            .split(",")
            .map((s) => q.options[Number(s.trim())])
            .filter(Boolean)
            .join(" & ");
        } else if (q.type !== "gap_fill" && raw !== "") {
          const idx = Number(raw);
          if (!Number.isNaN(idx) && q.options[idx]) label = q.options[idx];
        }
        mistakes.push({
          id: `${res.id}-${q.id}`,
          test_id: test.id,
          exam_label: `${test.exam_type} ${test.level} • ${test.skill}`,
          topic: test.topic,
          question: q,
          user_answer_label: label || "Not answered",
          created_at: res.created_at,
        });
      }
    }
  }

  return mistakes.slice(0, 60);
}

export async function listSavedVocabulary(
  userId: string
): Promise<SavedVocabularyRecord[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("saved_vocabulary")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(200);
    return (data as SavedVocabularyRecord[]) ?? [];
  }

  const store = getDemoStore();
  if (!store.vocabulary) store.vocabulary = [];
  return store.vocabulary
    .filter((v) => v.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function saveVocabularyWord(input: {
  user_id: string;
  word: string;
  translation_uz: string;
  context_sentence?: string;
}): Promise<SavedVocabularyRecord> {
  const cleanWord = input.word.trim();
  const cleanTranslation = input.translation_uz.trim();
  const cleanContext = (input.context_sentence ?? "").trim();

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("saved_vocabulary")
      .insert({
        user_id: input.user_id,
        word: cleanWord,
        translation_uz: cleanTranslation,
        context_sentence: cleanContext,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as SavedVocabularyRecord;
  }

  const store = getDemoStore();
  if (!store.vocabulary) store.vocabulary = [];
  const rec: SavedVocabularyRecord = {
    id: crypto.randomUUID(),
    user_id: input.user_id,
    word: cleanWord,
    translation_uz: cleanTranslation,
    context_sentence: cleanContext,
    created_at: new Date().toISOString(),
  };
  store.vocabulary.unshift(rec);
  return rec;
}

export async function deleteVocabularyWord(
  userId: string,
  wordId: string
): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb
      .from("saved_vocabulary")
      .delete()
      .eq("id", wordId)
      .eq("user_id", userId);
    return !error;
  }

  const store = getDemoStore();
  if (!store.vocabulary) return false;
  const before = store.vocabulary.length;
  store.vocabulary = store.vocabulary.filter(
    (v) => !(v.id === wordId && v.user_id === userId)
  );
  return store.vocabulary.length < before;
}

export async function createPasswordResetOtp(
  userId: string,
  telegramChatId?: number
): Promise<string> {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const sb = getSupabaseAdmin();

  if (sb) {
    if (telegramChatId) {
      await sb
        .from("users")
        .update({ telegram_chat_id: telegramChatId })
        .eq("id", userId);
    }
    await sb.from("password_reset_otps").insert({
      user_id: userId,
      code,
      expires_at: expiresAt,
      used: false,
    });
    return code;
  }

  const store = getDemoStore();
  if (!store.resetOtps) store.resetOtps = [];
  if (telegramChatId) {
    const u = store.users.find((x) => x.id === userId);
    if (u) u.telegram_chat_id = telegramChatId;
  }
  store.resetOtps.unshift({
    id: crypto.randomUUID(),
    user_id: userId,
    code,
    expires_at: expiresAt,
    used: false,
    created_at: new Date().toISOString(),
  });
  return code;
}

export async function verifyOtpAndResetPassword(params: {
  username: string;
  code: string;
  newPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  const user = await findUserByUsername(params.username);
  if (!user) return { ok: false, error: "Account not found." };

  const nowIso = new Date().toISOString();
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: otp } = await sb
      .from("password_reset_otps")
      .select("*")
      .eq("user_id", user.id)
      .eq("code", params.code.trim())
      .eq("used", false)
      .gt("expires_at", nowIso)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!otp) {
      return { ok: false, error: "Invalid or expired 6-digit code." };
    }

    await sb
      .from("password_reset_otps")
      .update({ used: true })
      .eq("id", (otp as PasswordResetOtpRecord).id);
    await sb
      .from("users")
      .update({ password_hash: hashPassword(params.newPassword) })
      .eq("id", user.id);
    return { ok: true };
  }

  const store = getDemoStore();
  if (!store.resetOtps) store.resetOtps = [];
  const otp = store.resetOtps.find(
    (o) =>
      o.user_id === user.id &&
      o.code === params.code.trim() &&
      !o.used &&
      o.expires_at > nowIso
  );
  if (!otp) {
    return { ok: false, error: "Invalid or expired 6-digit code." };
  }
  otp.used = true;
  user.password_hash = hashPassword(params.newPassword);
  return { ok: true };
}

// ============================================================================
// WRITING SUBMISSIONS & ADVANCED USER ANALYTICS (TZ v5.0)
// ============================================================================

export async function saveWritingSubmission(input: {
  user_id: string;
  exam_type: ExamType;
  task_type: WritingTaskType;
  prompt_title: string;
  prompt_text: string;
  essay_text: string;
  word_count: number;
  evaluation: WritingEvaluation;
}): Promise<WritingSubmissionRecord> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("writing_submissions")
      .insert({
        user_id: input.user_id,
        exam_type: input.exam_type,
        task_type: input.task_type,
        prompt_title: input.prompt_title,
        prompt_text: input.prompt_text,
        essay_text: input.essay_text,
        word_count: input.word_count,
        overall_score: input.evaluation.overall_score,
        numeric_band: input.evaluation.numeric_band,
        evaluation_json: input.evaluation,
      })
      .select("*")
      .single();
    if (!error && data) {
      return data as WritingSubmissionRecord;
    }
    console.error("Supabase saveWritingSubmission fallback:", error?.message);
  }

  const store = getDemoStore();
  if (!store.writings) store.writings = [];
  const rec: WritingSubmissionRecord = {
    id: crypto.randomUUID(),
    user_id: input.user_id,
    exam_type: input.exam_type,
    task_type: input.task_type,
    prompt_title: input.prompt_title,
    prompt_text: input.prompt_text,
    essay_text: input.essay_text,
    word_count: input.word_count,
    overall_score: input.evaluation.overall_score,
    numeric_band: input.evaluation.numeric_band,
    evaluation_json: input.evaluation,
    created_at: new Date().toISOString(),
  };
  store.writings.unshift(rec);
  return rec;
}

export async function listUserWritingSubmissions(
  userId: string
): Promise<WritingSubmissionRecord[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("writing_submissions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (!error && data) {
      return data as WritingSubmissionRecord[];
    }
  }

  const store = getDemoStore();
  if (!store.writings) store.writings = [];
  return store.writings
    .filter((w) => w.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 20);
}

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: "Multiple Choice",
  tfng: "True / False / Not Given",
  gap_fill: "Gap Filling",
  matching: "Matching Headings",
  multi_select: "Choose TWO",
};

export async function getUserAnalytics(userId: string): Promise<UserAnalytics> {
  const [results, writings] = await Promise.all([
    getUserResultsWithTests(userId),
    listUserWritingSubmissions(userId),
  ]);

  // Weekly / recent trend (oldest -> newest, up to 8 points)
  const chronological = [...results].reverse().slice(-8);
  const weekly_trend = chronological.map((r) => ({
    date: r.created_at,
    accuracy: Math.round(r.accuracy),
    label: new Date(r.created_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }));

  const skillSums: Record<ExamSkill, { attempts: number; sum: number }> = {
    Reading: { attempts: 0, sum: 0 },
    Listening: { attempts: 0, sum: 0 },
    Grammar: { attempts: 0, sum: 0 },
  };

  const qTypeStats: Record<QuestionType, { total: number; correct: number }> = {
    mcq: { total: 0, correct: 0 },
    tfng: { total: 0, correct: 0 },
    gap_fill: { total: 0, correct: 0 },
    matching: { total: 0, correct: 0 },
    multi_select: { total: 0, correct: 0 },
  };

  // Batch-load all referenced tests in 1 single query (eliminates N+1 latency)
  const uniqueTestIds = Array.from(new Set(results.map((r) => r.test_id)));
  const testsById = new Map<string, TestQuestion[]>();
  const sb = getSupabaseAdmin();
  if (sb && uniqueTestIds.length > 0) {
    const { data: batchTests } = await sb
      .from("generated_tests")
      .select("id, questions_json")
      .in("id", uniqueTestIds);
    for (const row of (batchTests ?? []) as Array<{
      id: string;
      questions_json: TestQuestion[];
    }>) {
      testsById.set(row.id, row.questions_json ?? []);
    }
  } else {
    for (const tid of uniqueTestIds) {
      const fullTest = await getTestById(tid);
      if (fullTest) testsById.set(tid, fullTest.questions_json);
    }
  }

  for (const r of results) {
    if (r.test?.skill && skillSums[r.test.skill]) {
      skillSums[r.test.skill].attempts += 1;
      skillSums[r.test.skill].sum += r.accuracy;
    }

    const questions = testsById.get(r.test_id);
    if (questions) {
      for (const q of questions) {
        const bucket = qTypeStats[q.type];
        if (!bucket) continue;
        bucket.total += 1;
        const userAns = r.user_answers[String(q.id)];
        if (isQuestionAnswerCorrect(q, userAns)) {
          bucket.correct += 1;
        }
      }
    }
  }

  const skill_breakdown: SkillBreakdown = {
    Reading: {
      attempts: skillSums.Reading.attempts,
      accuracy:
        skillSums.Reading.attempts > 0
          ? Math.round(skillSums.Reading.sum / skillSums.Reading.attempts)
          : 0,
    },
    Listening: {
      attempts: skillSums.Listening.attempts,
      accuracy:
        skillSums.Listening.attempts > 0
          ? Math.round(skillSums.Listening.sum / skillSums.Listening.attempts)
          : 0,
    },
    Grammar: {
      attempts: skillSums.Grammar.attempts,
      accuracy:
        skillSums.Grammar.attempts > 0
          ? Math.round(skillSums.Grammar.sum / skillSums.Grammar.attempts)
          : 0,
    },
  };

  const question_type_accuracy = (
    Object.keys(qTypeStats) as QuestionType[]
  )
    .filter((k) => qTypeStats[k].total > 0)
    .map((type) => {
      const { total, correct } = qTypeStats[type];
      return {
        type,
        label: QUESTION_TYPE_LABELS[type],
        total,
        correct,
        accuracy: Math.round((correct / total) * 100),
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy);

  const avgWritingBand =
    writings.length > 0
      ? Number(
          (
            writings.reduce((s, w) => s + Number(w.numeric_band || 0), 0) /
            writings.length
          ).toFixed(1)
        )
      : 0;

  const avgExamAcc =
    results.length > 0
      ? results.reduce((s, r) => s + r.accuracy, 0) / results.length
      : 0;
  const writingPct = avgWritingBand > 0 ? (avgWritingBand / 9) * 100 : 0;

  let readiness = 0;
  if (results.length > 0 && writings.length > 0) {
    readiness = Math.round(avgExamAcc * 0.7 + writingPct * 0.3);
  } else if (results.length > 0) {
    readiness = Math.round(avgExamAcc);
  } else if (writings.length > 0) {
    readiness = Math.round(writingPct);
  }

  let weakestArea = "Complete 1+ test to unlock diagnostics";
  if (question_type_accuracy.length > 0) {
    const worst = question_type_accuracy[0];
    weakestArea = `${worst.label} (${worst.accuracy}%)`;
  } else {
    const skills = (["Reading", "Listening", "Grammar"] as const)
      .filter((k) => skill_breakdown[k].attempts > 0)
      .sort((a, b) => skill_breakdown[a].accuracy - skill_breakdown[b].accuracy);
    if (skills.length > 0) {
      weakestArea = `${skills[0]} (${skill_breakdown[skills[0]].accuracy}%)`;
    }
  }

  return {
    readiness_percent: Math.min(100, Math.max(0, readiness)),
    weekly_trend,
    skill_breakdown,
    question_type_accuracy,
    writing_count: writings.length,
    average_writing_band: avgWritingBand,
    weakest_area: weakestArea,
  };
}

// ============================================================================
// TEACHER DASHBOARD & CLASSROOMS (TZ v5.0 Step 2)
// ============================================================================

function generateJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let part = "";
  for (let i = 0; i < 4; i++) {
    part += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CEFR-${part}`;
}

export async function createClassroom(input: {
  teacher_id: string;
  name: string;
  target_level: string;
}): Promise<ClassroomRecord> {
  const joinCode = generateJoinCode();
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("classrooms")
      .insert({
        teacher_id: input.teacher_id,
        name: input.name.trim(),
        target_level: input.target_level.trim() || "CEFR B2",
        join_code: joinCode,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ClassroomRecord;
  }

  const store = getDemoStore();
  if (!store.classrooms) store.classrooms = [];
  const rec: ClassroomRecord = {
    id: crypto.randomUUID(),
    teacher_id: input.teacher_id,
    name: input.name.trim(),
    target_level: input.target_level.trim() || "CEFR B2",
    join_code: joinCode,
    created_at: new Date().toISOString(),
  };
  store.classrooms.unshift(rec);
  return rec;
}

export async function deleteClassroomById(
  teacherId: string,
  classroomId: string,
  isAdmin: boolean
): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    let q = sb.from("classrooms").delete().eq("id", classroomId);
    if (!isAdmin) q = q.eq("teacher_id", teacherId);
    const { error } = await q;
    return !error;
  }

  const store = getDemoStore();
  if (!store.classrooms) return false;
  const before = store.classrooms.length;
  store.classrooms = store.classrooms.filter(
    (c) => !(c.id === classroomId && (isAdmin || c.teacher_id === teacherId))
  );
  if (store.classroomMembers) {
    store.classroomMembers = store.classroomMembers.filter(
      (m) => m.classroom_id !== classroomId
    );
  }
  if (store.classroomAssignments) {
    store.classroomAssignments = store.classroomAssignments.filter(
      (a) => a.classroom_id !== classroomId
    );
  }
  return store.classrooms.length < before;
}

export async function createClassroomAssignment(input: {
  teacher_id: string;
  is_admin: boolean;
  classroom_id: string;
  title: string;
  exam_type: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  question_count: number;
  due_date?: string | null;
}): Promise<ClassroomAssignmentRecord> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: room } = await sb
      .from("classrooms")
      .select("id, teacher_id")
      .eq("id", input.classroom_id)
      .maybeSingle();
    if (!room || (!input.is_admin && room.teacher_id !== input.teacher_id)) {
      throw new Error("Classroom not found or unauthorized");
    }

    const { data, error } = await sb
      .from("classroom_assignments")
      .insert({
        classroom_id: input.classroom_id,
        title: input.title.trim(),
        exam_type: input.exam_type,
        level: input.level,
        skill: input.skill,
        topic: input.topic.trim() || "Random",
        question_count: input.question_count,
        due_date: input.due_date || null,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ClassroomAssignmentRecord;
  }

  const store = getDemoStore();
  if (!store.classroomAssignments) store.classroomAssignments = [];
  const rec: ClassroomAssignmentRecord = {
    id: crypto.randomUUID(),
    classroom_id: input.classroom_id,
    title: input.title.trim(),
    exam_type: input.exam_type,
    level: input.level,
    skill: input.skill,
    topic: input.topic.trim() || "Random",
    question_count: input.question_count,
    due_date: input.due_date || null,
    created_at: new Date().toISOString(),
  };
  store.classroomAssignments.unshift(rec);
  return rec;
}

export async function listTeacherClassrooms(
  teacherId: string,
  isAdmin: boolean
): Promise<TeacherClassroomView[]> {
  const sb = getSupabaseAdmin();
  const [skillBreakdowns] = await Promise.all([getSkillBreakdownForAllUsers()]);

  if (sb) {
    let roomsQuery = sb
      .from("classrooms")
      .select("*")
      .order("created_at", { ascending: false });
    if (!isAdmin) roomsQuery = roomsQuery.eq("teacher_id", teacherId);
    const { data: roomsData } = await roomsQuery;
    const rooms = (roomsData as ClassroomRecord[] | null) ?? [];
    if (rooms.length === 0) return [];

    const roomIds = rooms.map((r) => r.id);
    const [{ data: membersData }, { data: assignmentsData }] =
      await Promise.all([
        sb
          .from("classroom_members")
          .select("*, users(*)")
          .in("classroom_id", roomIds),
        sb
          .from("classroom_assignments")
          .select("*")
          .in("classroom_id", roomIds)
          .order("created_at", { ascending: false }),
      ]);

    const members = (membersData ?? []) as Array<{
      classroom_id: string;
      student_id: string;
      joined_at: string;
      users?: UserRecord;
    }>;
    const assignments =
      (assignmentsData as ClassroomAssignmentRecord[] | null) ?? [];

    const studentIds = Array.from(new Set(members.map((m) => m.student_id)));
    const writingsByStudent = new Map<string, WritingSubmissionRecord[]>();
    if (studentIds.length > 0) {
      const { data: writingsData } = await sb
        .from("writing_submissions")
        .select("*")
        .in("user_id", studentIds)
        .order("created_at", { ascending: false });
      for (const w of (writingsData as WritingSubmissionRecord[] | null) ??
        []) {
        const list = writingsByStudent.get(w.user_id) ?? [];
        if (list.length < 5) list.push(w);
        writingsByStudent.set(w.user_id, list);
      }
    }

    return rooms.map((room) => {
      const roomMembers = members.filter((m) => m.classroom_id === room.id);
      const students: ClassroomStudentSummary[] = roomMembers
        .filter((m) => Boolean(m.users))
        .map((m) => {
          const u = m.users!;
          const writings = writingsByStudent.get(u.id) ?? [];
          const avgBand =
            writings.length > 0
              ? Number(
                  (
                    writings.reduce((s, w) => s + Number(w.numeric_band || 0), 0) /
                    writings.length
                  ).toFixed(1)
                )
              : 0;
          return {
            id: u.id,
            first_name: u.first_name,
            last_name: u.last_name,
            username: u.username,
            weighted_score: Number(u.weighted_score || 0),
            average_accuracy: Number(u.average_accuracy || 0),
            tests_completed: Number(u.tests_completed || 0),
            streak_days: Number(u.streak_days || 0),
            last_active_at: u.last_active_at,
            joined_at: m.joined_at,
            skills: skillBreakdowns[u.id] ?? {
              Reading: { attempts: 0, accuracy: 0 },
              Listening: { attempts: 0, accuracy: 0 },
              Grammar: { attempts: 0, accuracy: 0 },
            },
            writing_count: writings.length,
            average_writing_band: avgBand,
            recent_writings: writings,
          };
        })
        .sort((a, b) => b.weighted_score - a.weighted_score);

      return {
        ...room,
        students,
        assignments: assignments.filter((a) => a.classroom_id === room.id),
      };
    });
  }

  const store = getDemoStore();
  const rooms = (store.classrooms ?? []).filter(
    (c) => isAdmin || c.teacher_id === teacherId
  );

  return rooms.map((room) => {
    const members = (store.classroomMembers ?? []).filter(
      (m) => m.classroom_id === room.id
    );
    const students: ClassroomStudentSummary[] = members
      .map((m) => {
        const u = store.users.find((x) => x.id === m.student_id);
        if (!u) return null;
        const writings = (store.writings ?? [])
          .filter((w) => w.user_id === u.id)
          .slice(0, 5);
        const avgBand =
          writings.length > 0
            ? Number(
                (
                  writings.reduce((s, w) => s + Number(w.numeric_band || 0), 0) /
                  writings.length
                ).toFixed(1)
              )
            : 0;
        return {
          id: u.id,
          first_name: u.first_name,
          last_name: u.last_name,
          username: u.username,
          weighted_score: u.weighted_score,
          average_accuracy: u.average_accuracy,
          tests_completed: u.tests_completed,
          streak_days: u.streak_days ?? 0,
          last_active_at: u.last_active_at,
          joined_at: m.joined_at,
          skills: skillBreakdowns[u.id] ?? {
            Reading: { attempts: 0, accuracy: 0 },
            Listening: { attempts: 0, accuracy: 0 },
            Grammar: { attempts: 0, accuracy: 0 },
          },
          writing_count: writings.length,
          average_writing_band: avgBand,
          recent_writings: writings,
        };
      })
      .filter((s): s is ClassroomStudentSummary => s !== null)
      .sort((a, b) => b.weighted_score - a.weighted_score);

    return {
      ...room,
      students,
      assignments: (store.classroomAssignments ?? []).filter(
        (a) => a.classroom_id === room.id
      ),
    };
  });
}

export async function joinClassroomByCode(
  studentId: string,
  joinCode: string
): Promise<{ ok: boolean; classroomName?: string; error?: string }> {
  const cleanCode = joinCode.trim().toUpperCase();
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: room } = await sb
      .from("classrooms")
      .select("id, name")
      .ilike("join_code", cleanCode)
      .maybeSingle();
    if (!room) {
      return { ok: false, error: "Invalid Join Code. Please check with your teacher." };
    }
    const { error } = await sb.from("classroom_members").upsert(
      {
        classroom_id: room.id,
        student_id: studentId,
      },
      { onConflict: "classroom_id,student_id" }
    );
    if (error) return { ok: false, error: error.message };
    return { ok: true, classroomName: room.name };
  }

  const store = getDemoStore();
  const room = (store.classrooms ?? []).find(
    (c) => c.join_code.toUpperCase() === cleanCode
  );
  if (!room) {
    return { ok: false, error: "Invalid Join Code. Please check with your teacher." };
  }
  if (!store.classroomMembers) store.classroomMembers = [];
  const exists = store.classroomMembers.some(
    (m) => m.classroom_id === room.id && m.student_id === studentId
  );
  if (!exists) {
    store.classroomMembers.push({
      id: crypto.randomUUID(),
      classroom_id: room.id,
      student_id: studentId,
      joined_at: new Date().toISOString(),
    });
  }
  return { ok: true, classroomName: room.name };
}

export async function listStudentClassrooms(
  studentId: string
): Promise<StudentClassroomView[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: memberships } = await sb
      .from("classroom_members")
      .select("classroom_id")
      .eq("student_id", studentId);
    const roomIds = (memberships ?? []).map(
      (m: { classroom_id: string }) => m.classroom_id
    );
    if (roomIds.length === 0) return [];

    const [{ data: roomsData }, { data: assignmentsData }] = await Promise.all([
      sb
        .from("classrooms")
        .select("*, users(first_name, last_name)")
        .in("id", roomIds),
      sb
        .from("classroom_assignments")
        .select("*")
        .in("classroom_id", roomIds)
        .order("created_at", { ascending: false }),
    ]);

    const assignments =
      (assignmentsData as ClassroomAssignmentRecord[] | null) ?? [];
    return ((roomsData ?? []) as Array<Record<string, unknown>>).map((r) => {
      const teacher = r.users as
        | { first_name?: string; last_name?: string }
        | undefined;
      return {
        id: String(r.id),
        name: String(r.name),
        target_level: String(r.target_level),
        join_code: String(r.join_code),
        teacher_name: teacher
          ? `${teacher.first_name ?? ""} ${teacher.last_name ?? ""}`.trim()
          : "Teacher",
        assignments: assignments.filter((a) => a.classroom_id === String(r.id)),
      };
    });
  }

  const store = getDemoStore();
  const roomIds = new Set(
    (store.classroomMembers ?? [])
      .filter((m) => m.student_id === studentId)
      .map((m) => m.classroom_id)
  );
  return (store.classrooms ?? [])
    .filter((c) => roomIds.has(c.id))
    .map((c) => {
      const teacher = store.users.find((u) => u.id === c.teacher_id);
      return {
        id: c.id,
        name: c.name,
        target_level: c.target_level,
        join_code: c.join_code,
        teacher_name: teacher
          ? `${teacher.first_name} ${teacher.last_name}`
          : "Teacher",
        assignments: (store.classroomAssignments ?? []).filter(
          (a) => a.classroom_id === c.id
        ),
      };
    });
}

// ============================================================================
// SPEAKING SUBMISSIONS & PRO SUBSCRIPTION HELPERS (TZ v5.0 Steps 3 & 4)
// ============================================================================

export function isUserProActive(user: {
  role?: UserRole;
  plan?: "free" | "pro";
  plan_expires_at?: string | null;
}): boolean {
  // Launch Promo: PRO is free for everyone until PRO_FREE_MODE=false is set in Vercel
  if (process.env.PRO_FREE_MODE !== "false") return true;
  if (user.role === "admin") return true;
  if (user.plan !== "pro") return false;
  if (!user.plan_expires_at) return true;
  return new Date(user.plan_expires_at).getTime() > Date.now();
}

export async function activateUserProPlan(params: {
  usernameOrUserId: string;
  provider: "manual" | "payme" | "click";
  amountUzs: number;
  externalId?: string;
  days?: number;
}): Promise<{ ok: boolean; error?: string }> {
  const byId = await findUserById(params.usernameOrUserId);
  const user = byId ?? (await findUserByUsername(params.usernameOrUserId));
  if (!user) return { ok: false, error: "User not found" };

  const expiresAt = new Date(
    Date.now() + (params.days ?? 30) * 86400000
  ).toISOString();
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb
      .from("users")
      .update({ plan: "pro", plan_expires_at: expiresAt })
      .eq("id", user.id);
    if (error) return { ok: false, error: error.message };
    await sb.from("payments").insert({
      user_id: user.id,
      provider: params.provider,
      amount_uzs: params.amountUzs,
      plan: "pro",
      status: "paid",
      external_id: params.externalId ?? null,
    });
    return { ok: true };
  }

  user.plan = "pro";
  user.plan_expires_at = expiresAt;
  return { ok: true };
}

export async function saveSpeakingSubmission(input: {
  user_id: string;
  exam_type: ExamType;
  part: SpeakingPartType;
  prompt_title: string;
  prompt_text: string;
  transcript_text: string;
  duration_seconds: number;
  evaluation: SpeakingEvaluation;
}): Promise<SpeakingSubmissionRecord> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("speaking_submissions")
      .insert({
        user_id: input.user_id,
        exam_type: input.exam_type,
        part: input.part,
        prompt_title: input.prompt_title,
        prompt_text: input.prompt_text,
        transcript_text:
          input.evaluation.transcript_cleaned || input.transcript_text,
        duration_seconds: input.duration_seconds,
        overall_score: input.evaluation.overall_score,
        numeric_band: input.evaluation.numeric_band,
        evaluation_json: input.evaluation,
      })
      .select("*")
      .single();
    if (!error && data) {
      return data as SpeakingSubmissionRecord;
    }
    console.error("Supabase saveSpeakingSubmission fallback:", error?.message);
  }

  const store = getDemoStore();
  if (!store.speakings) store.speakings = [];
  const rec: SpeakingSubmissionRecord = {
    id: crypto.randomUUID(),
    user_id: input.user_id,
    exam_type: input.exam_type,
    part: input.part,
    prompt_title: input.prompt_title,
    prompt_text: input.prompt_text,
    transcript_text:
      input.evaluation.transcript_cleaned || input.transcript_text,
    duration_seconds: input.duration_seconds,
    overall_score: input.evaluation.overall_score,
    numeric_band: input.evaluation.numeric_band,
    evaluation_json: input.evaluation,
    created_at: new Date().toISOString(),
  };
  store.speakings.unshift(rec);
  return rec;
}

export async function listUserSpeakingSubmissions(
  userId: string
): Promise<SpeakingSubmissionRecord[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("speaking_submissions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (!error && data) {
      return data as SpeakingSubmissionRecord[];
    }
  }

  const store = getDemoStore();
  if (!store.speakings) store.speakings = [];
  return store.speakings
    .filter((s) => s.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 20);
}

export async function saveUserPlacementLevel(
  userId: string,
  badgeLabel: string
): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb
      .from("users")
      .update({
        target_goal: badgeLabel,
        last_active_at: new Date().toISOString(),
      })
      .eq("id", userId);
    return !error;
  }

  const store = getDemoStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) return false;
  user.target_goal = badgeLabel;
  user.last_active_at = new Date().toISOString();
  return true;
}
