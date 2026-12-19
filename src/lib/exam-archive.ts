import type {
  ExamLevel,
  ExamSkill,
  ExamType,
  WritingTaskType,
} from "@/types";

export interface ExamArchivePack {
  id: string;
  year: "2020" | "2021" | "2022" | "2023" | "2024" | "2025–2026";
  exam_type: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  title: string;
  description: string;
  question_count: 10 | 20 | 40;
}

export interface WritingPromptItem {
  id: string;
  year: "2020" | "2021" | "2022" | "2023" | "2024" | "2025–2026";
  exam_type: ExamType;
  task_type: WritingTaskType;
  min_words: number;
  recommended_minutes: number;
  title: string;
  prompt: string;
}

/**
 * Original 2020-2026 Exam-Style Archive packs modeled on real recurring IELTS
 * and Uzbekistan CEFR Multilevel themes (100% original, copyright-safe).
 */
export const EXAM_ARCHIVE_2020_2026: ExamArchivePack[] = [
  {
    id: "arc-2026-ai-work",
    year: "2025–2026",
    exam_type: "IELTS",
    level: "Academic",
    skill: "Reading",
    topic: "Technology",
    title: "AI Automation & The Future of Knowledge Work",
    description: "True/False/Not Given, Matching Headings & Summary Gap-Fill.",
    question_count: 10,
  },
  {
    id: "arc-2025-multilevel-green",
    year: "2025–2026",
    exam_type: "CEFR",
    level: "B2",
    skill: "Reading",
    topic: "Environment",
    title: "Desert Greening & Water Conservation in Central Asia",
    description: "CEFR Multilevel Reading format with verbatim evidence quotes.",
    question_count: 10,
  },
  {
    id: "arc-2024-ielts-urban",
    year: "2024",
    exam_type: "IELTS",
    level: "Academic",
    skill: "Reading",
    topic: "Environment",
    title: "15-Minute Cities & Sustainable Urban Mobility",
    description: "Academic passage featuring Choose TWO and Matching tasks.",
    question_count: 20,
  },
  {
    id: "arc-2024-cefr-c1-gram",
    year: "2024",
    exam_type: "CEFR",
    level: "C1",
    skill: "Grammar",
    topic: "Science",
    title: "C1 Multilevel Inversion, Participles & Academic Lexis",
    description: "High-frequency grammar traps from 2024 Multilevel sessions.",
    question_count: 10,
  },
  {
    id: "arc-2023-ielts-listen",
    year: "2023",
    exam_type: "IELTS",
    level: "Academic",
    skill: "Listening",
    topic: "Science",
    title: "University Marine Biology Fieldwork Briefing",
    description: "Section 3 dialogue style with Gap-Fill & Multiple Choice.",
    question_count: 10,
  },
  {
    id: "arc-2022-cefr-b2-biz",
    year: "2022",
    exam_type: "CEFR",
    level: "B2",
    skill: "Reading",
    topic: "Business",
    title: "Remote Work Culture & Digital Nomad Economies",
    description: "Post-2022 recurring Multilevel & IELTS General reading theme.",
    question_count: 10,
  },
  {
    id: "arc-2021-history-silk",
    year: "2021",
    exam_type: "IELTS",
    level: "Academic",
    skill: "Reading",
    topic: "History",
    title: "Ancient Trade Corridors & Cultural Exchange",
    description: "Classic historical IELTS Academic reading comprehension.",
    question_count: 10,
  },
  {
    id: "arc-2020-edtech",
    year: "2020",
    exam_type: "CEFR",
    level: "B1",
    skill: "Listening",
    topic: "Technology",
    title: "Transitioning to Online University Classrooms",
    description: "2020–2021 recurring education & technology listening topic.",
    question_count: 10,
  },
];

export const WRITING_PROMPTS_2020_2026: WritingPromptItem[] = [
  {
    id: "wp-2026-ielts2-ai",
    year: "2025–2026",
    exam_type: "IELTS",
    task_type: "ielts_task2",
    min_words: 250,
    recommended_minutes: 40,
    title: "AI Tools in Schools & Universities",
    prompt:
      "Artificial intelligence tools are increasingly used by students to research and draft school assignments. Some educators argue this harms critical thinking, while others believe it prepares young people for modern careers. Discuss both views and give your own opinion.",
  },
  {
    id: "wp-2024-ielts2-cities",
    year: "2024",
    exam_type: "IELTS",
    task_type: "ielts_task2",
    min_words: 250,
    recommended_minutes: 40,
    title: "Public Transport vs. Private Cars",
    prompt:
      "In many growing cities, traffic congestion and air pollution have reached critical levels. Some people think governments should make public transport completely free, while others believe increasing taxes on private cars is more effective. To what extent do you agree or disagree?",
  },
  {
    id: "wp-2023-ielts1-energy",
    year: "2023",
    exam_type: "IELTS",
    task_type: "ielts_task1",
    min_words: 150,
    recommended_minutes: 20,
    title: "Renewable Electricity Share (2020–2025)",
    prompt:
      "The table below compares the percentage of electricity generated from solar, wind, and hydro power in four countries between 2020 and 2025: Country A (Solar 12% -> 28%, Wind 18% -> 25%), Country B (Solar 5% -> 19%, Hydro 40% -> 38%), Country C (Wind 22% -> 41%, Solar 8% -> 16%). Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
  },
  {
    id: "wp-2025-cefr-essay-youth",
    year: "2025–2026",
    exam_type: "CEFR",
    task_type: "cefr_essay",
    min_words: 250,
    recommended_minutes: 40,
    title: "Studying Abroad vs. Local Universities",
    prompt:
      "More young people in Uzbekistan are choosing to study abroad after high school, while others prefer enrolling in local or international branch universities at home. What are the advantages and disadvantages of studying abroad? Support your ideas with clear reasons and examples.",
  },
  {
    id: "wp-2024-cefr-letter-complaint",
    year: "2024",
    exam_type: "CEFR",
    task_type: "cefr_letter",
    min_words: 150,
    recommended_minutes: 20,
    title: "Formal Letter to City Library Director",
    prompt:
      "You regularly study at your local public library, but recently the quiet reading room has become noisy and the Wi-Fi connection frequently disconnects. Write a formal letter to the library director explaining the problems, how they affect exam preparation, and suggesting practical solutions.",
  },
  {
    id: "wp-2022-ielts2-remote",
    year: "2022",
    exam_type: "IELTS",
    task_type: "ielts_task2",
    min_words: 250,
    recommended_minutes: 40,
    title: "Remote Work & Work-Life Balance",
    prompt:
      "Many companies now allow employees to work from home several days a week. Do the advantages of remote working outweigh the disadvantages for both workers and employers?",
  },
  {
    id: "wp-2021-cefr-letter-friend",
    year: "2021",
    exam_type: "CEFR",
    task_type: "cefr_letter",
    min_words: 150,
    recommended_minutes: 20,
    title: "Informal Letter About English Exam Prep",
    prompt:
      "Your friend from another city is planning to take the CEFR Multilevel exam in three months and asked for your advice. Write a letter describing your daily study routine, recommending the best way to improve reading and writing, and encouraging them.",
  },
  {
    id: "wp-2020-ielts2-health",
    year: "2020",
    exam_type: "IELTS",
    task_type: "ielts_task2",
    min_words: 250,
    recommended_minutes: 40,
    title: "Preventive Healthcare vs. Hospital Funding",
    prompt:
      "Some people argue that governments should invest more money in preventing illness through sports and healthy food education rather than building more hospitals. To what extent do you agree or disagree?",
  },
];

export interface SpeakingPromptItem {
  id: string;
  year: "2020" | "2021" | "2022" | "2023" | "2024" | "2025–2026";
  exam_type: ExamType;
  part: "part1" | "part2" | "part3" | "cefr_speaking";
  prep_seconds: number;
  speak_seconds: number;
  title: string;
  prompt: string;
  bullet_points: string[];
}

export const SPEAKING_PROMPTS_2020_2026: SpeakingPromptItem[] = [
  {
    id: "sp-2026-part2-skill",
    year: "2025–2026",
    exam_type: "IELTS",
    part: "part2",
    prep_seconds: 60,
    speak_seconds: 120,
    title: "Describe a Practical Skill You Learned Recently",
    prompt:
      "Describe a useful skill you learned outside of school or university that helped you in daily life or studies.",
    bullet_points: [
      "What the skill is and how you learned it",
      "Why you decided to learn it",
      "What difficulties you faced at first",
      "Explain how this skill has benefited you",
    ],
  },
  {
    id: "sp-2025-part1-hometown",
    year: "2025–2026",
    exam_type: "IELTS",
    part: "part1",
    prep_seconds: 10,
    speak_seconds: 60,
    title: "Hometown, Study Routine & Daily Technology",
    prompt:
      "Answer naturally in 4–6 sentences: Tell me about the city or town where you live. What do you enjoy most about living there, and has it changed much in recent years?",
    bullet_points: [
      "Give a clear direct answer first",
      "Add 1 specific detail or example",
      "Mention one recent change you noticed",
    ],
  },
  {
    id: "sp-2024-part3-ai",
    year: "2024",
    exam_type: "IELTS",
    part: "part3",
    prep_seconds: 15,
    speak_seconds: 90,
    title: "Technology, Automation & Human Creativity",
    prompt:
      "Do you think artificial intelligence will eventually replace human teachers in schools and universities? Why or why not?",
    bullet_points: [
      "State a balanced academic viewpoint",
      "Compare AI efficiency with human mentorship",
      "Conclude with a future prediction",
    ],
  },
  {
    id: "sp-2024-cefr-opinion",
    year: "2024",
    exam_type: "CEFR",
    part: "cefr_speaking",
    prep_seconds: 60,
    speak_seconds: 120,
    title: "CEFR Multilevel Part 3: Online vs. Offline Education",
    prompt:
      "Some students prefer studying online from home, while others believe traditional classroom learning is far more effective. Present both sides and explain your personal preference.",
    bullet_points: [
      "Mention two advantages of online learning",
      "Mention two advantages of classroom learning",
      "State your own preference with reasons",
    ],
  },
  {
    id: "sp-2022-part2-place",
    year: "2022",
    exam_type: "IELTS",
    part: "part2",
    prep_seconds: 60,
    speak_seconds: 120,
    title: "Describe a Quiet Place Where You Like to Study",
    prompt:
      "Describe a peaceful place you often go to study, read, or concentrate on important tasks.",
    bullet_points: [
      "Where this place is located",
      "How often you visit it",
      "What you usually do there",
      "Explain why it helps you focus so well",
    ],
  },
];
