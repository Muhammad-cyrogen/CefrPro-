export type UserRole = "student" | "teacher" | "admin";

export type ExamType = "CEFR" | "IELTS";

export type ExamLevel = "A2" | "B1" | "B2" | "C1" | "Academic" | "General";

export type ExamSkill = "Reading" | "Listening" | "Grammar";

export type QuestionType =
  | "mcq"
  | "tfng"
  | "gap_fill"
  | "matching"
  | "multi_select";

export type TopicOption =
  | "Random"
  | "Technology"
  | "Environment"
  | "Science"
  | "History"
  | "Business";

export interface UserRecord {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  password_hash: string;
  telegram_username: string | null;
  telegram_chat_id?: number | null;
  role: UserRole;
  is_banned: boolean;
  weighted_score: number;
  average_accuracy: number;
  tests_completed: number;
  streak_days?: number;
  last_streak_date?: string | null;
  target_goal?: string | null;
  plan?: "free" | "pro";
  plan_expires_at?: string | null;
  daily_generations_count: number;
  last_generation_date: string | null;
  last_active_at: string;
  created_at: string;
}

export type PublicUser = Omit<UserRecord, "password_hash">;

export interface TestQuestion {
  id: number;
  type: QuestionType;
  part?: number; // 1, 2, or 3 for Full Mock tests
  prompt: string;
  options: string[];
  correct_option_index: number; // for mcq / tfng / matching
  correct_option_indices?: number[]; // for multi_select (Choose TWO)
  correct_answer_text: string; // canonical answer (also used for gap_fill)
  accepted_answers?: string[]; // alternative valid spellings for gap_fill
  evidence_quote: string;
  explanation_en: string;
  explanation_uz: string;
}

/** Question payload sent to the client during an active exam (anti-cheat: answers stripped) */
export interface ClientExamQuestion {
  id: number;
  type: QuestionType;
  part?: number;
  prompt: string;
  options: string[];
}

export interface SavedVocabularyRecord {
  id: string;
  user_id: string;
  word: string;
  translation_uz: string;
  context_sentence: string;
  created_at: string;
}

export interface GeneratedTestRecord {
  id: string;
  exam_type: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  question_count: number;
  passage_or_transcript: string;
  audio_url: string | null;
  questions_json: TestQuestion[];
  is_reported: boolean;
  status: "active" | "verified" | "archived";
  created_at: string;
}

export interface TestAttemptRecord {
  id: string;
  user_id: string;
  test_id: string;
  draft_answers: Record<string, string>;
  started_at: string;
  expires_at: string;
  status: "in_progress" | "completed";
}

export interface ClientExamPayload {
  id: string;
  exam_type: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  question_count: number;
  duration_seconds: number;
  passage_or_transcript: string;
  audio_url: string | null;
  questions: ClientExamQuestion[];
  attempt?: {
    started_at: string;
    expires_at: string;
    remaining_seconds: number;
    draft_answers: Record<string, string>;
  };
  created_at: string;
}

export interface TestResultRecord {
  id: string;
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
  created_at: string;
}

export interface QuestionReportRecord {
  id: string;
  test_id: string;
  question_index: number;
  user_id: string | null;
  username?: string;
  reason: string;
  status: "open" | "fixed" | "dismissed";
  created_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  first_name: string;
  last_name: string;
  username: string;
  weighted_score: number;
  average_accuracy: number;
  tests_completed: number;
  estimated_level: string;
  last_active_at: string;
}

export interface SkillBreakdown {
  Reading: { attempts: number; accuracy: number };
  Listening: { attempts: number; accuracy: number };
  Grammar: { attempts: number; accuracy: number };
}

export type WritingTaskType =
  | "ielts_task1"
  | "ielts_task2"
  | "cefr_letter"
  | "cefr_essay";

export interface WritingCorrection {
  original: string;
  corrected: string;
  reason_en: string;
  reason_uz: string;
}

export interface WritingEvaluation {
  overall_score: string;
  numeric_band: number;
  criteria: {
    task_response: { score: number; feedback: string };
    coherence_cohesion: { score: number; feedback: string };
    lexical_resource: { score: number; feedback: string };
    grammatical_range: { score: number; feedback: string };
  };
  strengths: string[];
  improvements_en: string[];
  improvements_uz: string[];
  corrections: WritingCorrection[];
  improved_c1_version: string;
}

export interface WritingSubmissionRecord {
  id: string;
  user_id: string;
  exam_type: ExamType;
  task_type: WritingTaskType;
  prompt_title: string;
  prompt_text: string;
  essay_text: string;
  word_count: number;
  overall_score: string;
  numeric_band: number;
  evaluation_json: WritingEvaluation;
  created_at: string;
}

export interface UserAnalytics {
  readiness_percent: number;
  weekly_trend: Array<{
    date: string;
    accuracy: number;
    label: string;
  }>;
  skill_breakdown: SkillBreakdown;
  question_type_accuracy: Array<{
    type: QuestionType;
    label: string;
    total: number;
    correct: number;
    accuracy: number;
  }>;
  writing_count: number;
  average_writing_band: number;
  weakest_area: string;
}

export interface ClassroomRecord {
  id: string;
  teacher_id: string;
  name: string;
  target_level: string;
  join_code: string;
  created_at: string;
}

export interface ClassroomAssignmentRecord {
  id: string;
  classroom_id: string;
  title: string;
  exam_type: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  question_count: number;
  due_date: string | null;
  created_at: string;
}

export interface ClassroomStudentSummary {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  weighted_score: number;
  average_accuracy: number;
  tests_completed: number;
  streak_days: number;
  last_active_at: string;
  joined_at: string;
  skills: SkillBreakdown;
  writing_count: number;
  average_writing_band: number;
  recent_writings: WritingSubmissionRecord[];
}

export interface TeacherClassroomView extends ClassroomRecord {
  students: ClassroomStudentSummary[];
  assignments: ClassroomAssignmentRecord[];
}

export interface StudentClassroomView {
  id: string;
  name: string;
  target_level: string;
  join_code: string;
  teacher_name: string;
  assignments: ClassroomAssignmentRecord[];
}

export type SpeakingPartType = "part1" | "part2" | "part3" | "cefr_speaking";

export interface SpeakingEvaluation {
  overall_score: string;
  numeric_band: number;
  transcript_cleaned: string;
  criteria: {
    fluency_coherence: { score: number; feedback: string };
    pronunciation: { score: number; feedback: string };
    lexical_resource: { score: number; feedback: string };
    grammatical_range: { score: number; feedback: string };
  };
  strengths: string[];
  improvements_en: string[];
  improvements_uz: string[];
  model_c1_answer: string;
}

export interface SpeakingSubmissionRecord {
  id: string;
  user_id: string;
  exam_type: ExamType;
  part: SpeakingPartType;
  prompt_title: string;
  prompt_text: string;
  transcript_text: string;
  duration_seconds: number;
  overall_score: string;
  numeric_band: number;
  evaluation_json: SpeakingEvaluation;
  created_at: string;
}
