export type PlacementSection = "grammar" | "reading" | "listening";
export type PlacementDifficulty = "A2" | "B1" | "B2" | "C1";

export interface PlacementQuestion {
  id: number;
  section: PlacementSection;
  difficulty: PlacementDifficulty;
  weight: number;
  prompt: string;
  options: string[];
  correct_option_index: number;
  evidence_quote: string;
  explanation_en: string;
  explanation_uz: string;
}

export interface ClientPlacementQuestion {
  id: number;
  section: PlacementSection;
  difficulty: PlacementDifficulty;
  prompt: string;
  options: string[];
}

export const PLACEMENT_READING_TITLE =
  "The Architecture of Attention in the Digital Era";

export const PLACEMENT_READING_PASSAGE = `Over the past two decades, smartphones and algorithmic feeds have transformed not only how people access information, but also how they sustain concentration. Cognitive psychologists distinguish between two modes of attention: bottom-up attention, which is triggered automatically by sudden stimuli such as notification chimes or flashing banners, and top-down attention, which requires deliberate mental effort to stay focused on a demanding task like reading an academic article.

Recent laboratory studies indicate that frequent task-switching carries a measurable cognitive cost known as "attention residue." When a student pauses an essay to check a brief message, part of their working memory remains anchored to that message for several minutes after returning to the essay. Consequently, individuals who claim to multitask effectively often take significantly longer to complete complex assignments and make more subtle comprehension errors than those who work in uninterrupted blocks.

Nevertheless, researchers caution against blaming digital devices indiscriminately. Digital tools also enable rapid cross-referencing, spaced-repetition flashcards, and immediate feedback that earlier generations lacked. Rather than advocating complete digital abstinence, most cognitive scientists recommend "intentional friction"—deliberate environmental adjustments such as placing phones in another room during study sessions or disabling non-essential alerts—to protect top-down focus without sacrificing the genuine advantages of modern technology.`;

export const PLACEMENT_LISTENING_TITLE =
  "Academic Skills Podcast: Mastering Independent Study at University";

export const PLACEMENT_LISTENING_TRANSCRIPT = `Welcome to today's Academic Skills Podcast. I'm Dr. Helen Carter, and today we're talking about the biggest adjustment first-year university students face: moving from structured school timetables to independent study.

In high school, teachers typically remind you about every deadline and check your homework every week. At university, however, you might only have twelve hours of lectures, while being expected to spend at least twenty-five hours studying on your own. Many students initially interpret this extra free time as a break, only to feel overwhelmed right before midterm exams.

So, what actually works? First, treat your study schedule like a part-time job. Block out fixed two-hour sessions in the library rather than waiting until you feel motivated. Second, avoid passive rereading. Simply highlighting pages creates an illusion of mastery. Instead, close your notebook after each chapter and write down the main arguments from memory—a technique called active recall.

Finally, don't wait until a crisis to visit your tutor's office hours. Most lecturers genuinely welcome short, specific questions about readings or essay outlines, yet fewer than fifteen percent of first-year students ever attend office hours before their first graded assignment. Taking that small step early can dramatically improve both your confidence and your final grade.`;

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // ================= SECTION 1: GRAMMAR & VOCABULARY (10 Qs) =================
  {
    id: 1,
    section: "grammar",
    difficulty: "A2",
    weight: 1.0,
    prompt: "My sister _____ in Tashkent since 2021, and she loves her job there.",
    options: ["lives", "has lived", "is living", "lived"],
    correct_option_index: 1,
    evidence_quote: "since 2021",
    explanation_en:
      "Use Present Perfect ('has lived') with 'since + point in time' for actions that started in the past and continue now.",
    explanation_uz:
      "'since 2021' iborasi o‘tmishda boshlanib hozirgacha davom etayotgan harakatni bildiradi, shuning uchun Present Perfect ('has lived') ishlatiladi.",
  },
  {
    id: 2,
    section: "grammar",
    difficulty: "A2",
    weight: 1.0,
    prompt: "Could you tell me where _____ the nearest metro station?",
    options: [
      "is located",
      "can I find",
      "I can find",
      "did I find",
    ],
    correct_option_index: 2,
    evidence_quote: "Could you tell me where",
    explanation_en:
      "Indirect questions use normal subject + verb word order ('where I can find'), not inverted question order.",
    explanation_uz:
      "Bilvosita savollarda ('Could you tell me where...') ega + fe’l tartibi saqlanadi: 'where I can find'.",
  },
  {
    id: 3,
    section: "grammar",
    difficulty: "B1",
    weight: 1.5,
    prompt:
      "If the train _____ on time yesterday, we wouldn't have missed the opening ceremony.",
    options: ["arrived", "would arrive", "had arrived", "has arrived"],
    correct_option_index: 2,
    evidence_quote: "yesterday, we wouldn't have missed",
    explanation_en:
      "Third Conditional describes an unreal past situation: If + Past Perfect ('had arrived'), would have + past participle.",
    explanation_uz:
      "3-tur shart gapda (o‘tmishdagi amalga oshmagan holat) 'If' qismida Past Perfect ('had arrived') qo‘llaniladi.",
  },
  {
    id: 4,
    section: "grammar",
    difficulty: "B1",
    weight: 1.5,
    prompt:
      "The research team had to _____ the field trip because of the severe snowstorm.",
    options: ["put off", "take off", "give in", "look after"],
    correct_option_index: 0,
    evidence_quote: "because of the severe snowstorm",
    explanation_en:
      "'Put off' is a phrasal verb meaning to postpone or delay an event to a later time.",
    explanation_uz:
      "'Put off' — kechiktirmoq, boshqa kunga qoldirmoq ma’nosini beruvchi frazali fe’l.",
  },
  {
    id: 5,
    section: "grammar",
    difficulty: "B1",
    weight: 1.5,
    prompt:
      "Despite _____ very tired after the flight, Karim attended the afternoon seminar.",
    options: ["he was", "being", "to be", "of being"],
    correct_option_index: 1,
    evidence_quote: "Despite",
    explanation_en:
      "'Despite' is a preposition and must be followed by a noun or gerund ('being'), never 'of' or a full clause directly.",
    explanation_uz:
      "'Despite' predlogidan keyin ot yoki gerundiy ('being') keladi; 'despite of' deyish xato.",
  },
  {
    id: 6,
    section: "grammar",
    difficulty: "B2",
    weight: 2.0,
    prompt:
      "Not only _____ the budget deadline, but the department also reduced operating costs by 12%.",
    options: [
      "they met",
      "did they meet",
      "they did meet",
      "have they been met",
    ],
    correct_option_index: 1,
    evidence_quote: "Not only",
    explanation_en:
      "When a negative or restrictive adverbial like 'Not only' starts a sentence, subject-auxiliary inversion ('did they meet') is required.",
    explanation_uz:
      "Gap 'Not only' bilan boshlanganda inversiya (yordamchi fe’l egadan oldin kelishi) ishlatiladi: 'did they meet'.",
  },
  {
    id: 7,
    section: "grammar",
    difficulty: "B2",
    weight: 2.0,
    prompt:
      "The committee expressed serious concerns about the _____ of building a highway through protected wetlands.",
    options: ["feasibility", "hospitality", "fragility", "redundancy"],
    correct_option_index: 0,
    evidence_quote: "building a highway through protected wetlands",
    explanation_en:
      "'Feasibility' means how practical or realistic a proposed project is to carry out.",
    explanation_uz:
      "'Feasibility' — loyihaning amalda bajarilishi mumkinligi, maqsadga muvofiqligi degan ma’noni anglatadi.",
  },
  {
    id: 8,
    section: "grammar",
    difficulty: "B2",
    weight: 2.0,
    prompt:
      "By the time the new policy takes effect next autumn, engineers _____ the solar grid for nearly three years.",
    options: [
      "will test",
      "will have been testing",
      "are testing",
      "have tested",
    ],
    correct_option_index: 1,
    evidence_quote: "By the time ... next autumn ... for nearly three years",
    explanation_en:
      "Future Perfect Continuous ('will have been testing') emphasizes the duration of an activity up to a future point.",
    explanation_uz:
      "'By the time + kelajak vaqti' va 'for nearly three years' davomiylikni bildirgani uchun Future Perfect Continuous ishlatiladi.",
  },
  {
    id: 9,
    section: "grammar",
    difficulty: "C1",
    weight: 3.0,
    prompt:
      "_____ the initial funding been approved earlier, the vaccine trial would already be in its final phase.",
    options: ["Were", "Should", "Had", "Provided"],
    correct_option_index: 2,
    evidence_quote: "been approved earlier ... would already be",
    explanation_en:
      "Formal inverted mixed conditional omits 'if' and fronts 'Had': 'Had the initial funding been approved...'",
    explanation_uz:
      "Rasmiy C1 uslubida 'If' tushirib qoldirilib, 'Had' gap boshiga chiqariladi (Inverted Conditional).",
  },
  {
    id: 10,
    section: "grammar",
    difficulty: "C1",
    weight: 3.0,
    prompt:
      "Although the CEO's apology sounded sincere, critics argued it was merely a _____ gesture designed to calm investors.",
    options: ["perfunctory", "meticulous", "unanimous", "lucrative"],
    correct_option_index: 0,
    evidence_quote: "merely a ... gesture designed to calm investors",
    explanation_en:
      "'Perfunctory' describes an action done superficially or merely as a routine duty without genuine depth.",
    explanation_uz:
      "'Perfunctory' — shunchaki nomiga, yuzaki qilingan harakat degan C1 darajadagi sifat.",
  },

  // ================= SECTION 2: MINI READING (5 Qs) =================
  {
    id: 11,
    section: "reading",
    difficulty: "B1",
    weight: 1.5,
    prompt:
      "According to Paragraph 1, what is the main difference between bottom-up and top-down attention?",
    options: [
      "Bottom-up attention is automatic, whereas top-down attention requires conscious effort.",
      "Bottom-up attention is only used while reading academic articles.",
      "Top-down attention is triggered by notification chimes and banners.",
      "Top-down attention is faster and requires no working memory.",
    ],
    correct_option_index: 0,
    evidence_quote:
      "bottom-up attention, which is triggered automatically by sudden stimuli ... and top-down attention, which requires deliberate mental effort",
    explanation_en:
      "Paragraph 1 contrasts automatic bottom-up attention with deliberate, effortful top-down attention.",
    explanation_uz:
      "1-xatboshida 'bottom-up' diqqat avtomatik tarzda uyg‘onishi, 'top-down' diqqat esa ongli aqliy harakat talab qilishi aniq aytilgan.",
  },
  {
    id: 12,
    section: "reading",
    difficulty: "B1",
    weight: 1.5,
    prompt: "What does the term 'attention residue' refer to in Paragraph 2?",
    options: [
      "The exhaustion felt after sleeping too little before an exam.",
      "Mental focus remaining stuck on a previous distraction after switching back to work.",
      "A technical bug caused by having too many browser tabs open.",
      "The ability of skilled multitaskers to finish essays faster.",
    ],
    correct_option_index: 1,
    evidence_quote:
      "part of their working memory remains anchored to that message for several minutes after returning to the essay.",
    explanation_en:
      "Attention residue means part of your working memory stays tied to the interruption even after you resume your task.",
    explanation_uz:
      "'Attention residue' — chalg‘ituvchi xabarni ko‘rib, asosiy ishga qaytgandan keyin ham xotiraning bir qismi o‘sha xabarda qolib ketishi.",
  },
  {
    id: 13,
    section: "reading",
    difficulty: "B2",
    weight: 2.0,
    prompt:
      "Which of the following is mentioned as a benefit of digital tools in Paragraph 3?",
    options: [
      "They completely eliminate the need for uninterrupted study blocks.",
      "They allow fast cross-referencing and spaced-repetition practice.",
      "They automatically disable non-essential alerts during exams.",
      "They guarantee higher grades without deliberate effort.",
    ],
    correct_option_index: 1,
    evidence_quote:
      "Digital tools also enable rapid cross-referencing, spaced-repetition flashcards, and immediate feedback",
    explanation_en:
      "Paragraph 3 highlights rapid cross-referencing, spaced-repetition flashcards, and immediate feedback as genuine advantages.",
    explanation_uz:
      "3-xatboshida raqamli vositalarning tezkor ma’lumot solishtirish, flashcards va tezkor fikr-mulohaza kabi foydalari sanab o‘tilgan.",
  },
  {
    id: 14,
    section: "reading",
    difficulty: "B2",
    weight: 2.0,
    prompt:
      "In Paragraph 3, the phrase 'intentional friction' is best illustrated by:",
    options: [
      "Throwing away smartphones and returning strictly to paper books.",
      "Checking messages every five minutes to avoid missing urgent news.",
      "Putting your phone in another room while studying to reduce easy distractions.",
      "Buying a slower computer so websites load more gradually.",
    ],
    correct_option_index: 2,
    evidence_quote:
      "deliberate environmental adjustments such as placing phones in another room during study sessions or disabling non-essential alerts",
    explanation_en:
      "Intentional friction means adding small physical or digital barriers (like leaving your phone in another room) to protect focus.",
    explanation_uz:
      "'Intentional friction' — diqqatni saqlash uchun ataylab kichik to‘siq yaratish, masalan, telefonni boshqa xonada qoldirish.",
  },
  {
    id: 15,
    section: "reading",
    difficulty: "C1",
    weight: 3.0,
    prompt: "How would you best describe the author's overall tone in the passage?",
    options: [
      "Alarmist and hostile toward all modern digital devices.",
      "Balanced and analytical, weighing cognitive drawbacks against practical benefits.",
      "Sarcastic toward students who rely on flashcards.",
      "Overly optimistic, claiming multitasking improves essay accuracy.",
    ],
    correct_option_index: 1,
    evidence_quote:
      "Nevertheless, researchers caution against blaming digital devices indiscriminately ... without sacrificing the genuine advantages of modern technology.",
    explanation_en:
      "The author presents evidence of distraction costs while explicitly acknowledging technology's benefits and recommending a balanced approach.",
    explanation_uz:
      "Muallif ham chalg‘ish zararini, ham texnologiya foydalarini xolis tahlil qilib, muvozanatli yechim taklif etadi.",
  },

  // ================= SECTION 3: MINI LISTENING (5 Qs) =================
  {
    id: 16,
    section: "listening",
    difficulty: "A2",
    weight: 1.0,
    prompt: "Who is the target audience of Dr. Helen Carter's podcast episode?",
    options: [
      "High school teachers planning exam schedules",
      "First-year university students adapting to independent study",
      "Postgraduate researchers applying for grants",
      "Parents choosing a boarding school",
    ],
    correct_option_index: 1,
    evidence_quote:
      "today we're talking about the biggest adjustment first-year university students face: moving from structured school timetables to independent study.",
    explanation_en:
      "Dr. Carter introduces the episode specifically around first-year university students adjusting to independent study.",
    explanation_uz:
      "Spiker podkast 1-kurs talabalarining mustaqil o‘qishga moslashishi haqida ekanini boshidanoq aytadi.",
  },
  {
    id: 17,
    section: "listening",
    difficulty: "B1",
    weight: 1.5,
    prompt:
      "How many hours of independent study per week are university students typically expected to do?",
    options: [
      "About 12 hours",
      "At least 25 hours",
      "Fewer than 15 hours",
      "Exactly 2 hours",
    ],
    correct_option_index: 1,
    evidence_quote:
      "you might only have twelve hours of lectures, while being expected to spend at least twenty-five hours studying on your own.",
    explanation_en:
      "Twelve hours is the lecture time; students are expected to spend at least 25 hours studying independently.",
    explanation_uz:
      "12 soat — bu ma’ruzalar vaqti; mustaqil o‘qish uchun esa kamida 25 soat kutiladi.",
  },
  {
    id: 18,
    section: "listening",
    difficulty: "B2",
    weight: 2.0,
    prompt: "Why does the speaker warn against simply highlighting textbook pages?",
    options: [
      "It damages library books and leads to fines.",
      "It takes longer than attending lectures.",
      "It creates a false feeling that you have mastered the material.",
      "Lecturers forbid colored markers in exams.",
    ],
    correct_option_index: 2,
    evidence_quote:
      "Simply highlighting pages creates an illusion of mastery.",
    explanation_en:
      "Passive rereading and highlighting feel productive ('illusion of mastery') without truly testing memory.",
    explanation_uz:
      "Shunchaki chizib chiqish materialni o‘zlashtirgandek soxta taassurot ('illusion of mastery') uyg‘otadi.",
  },
  {
    id: 19,
    section: "listening",
    difficulty: "B2",
    weight: 2.0,
    prompt: "What does 'active recall' involve according to the podcast?",
    options: [
      "Closing your notes after a chapter and writing the key arguments from memory.",
      "Listening to recorded lectures at double speed before bed.",
      "Waiting until you feel motivated to study with friends.",
      "Memorizing every footnote word for word.",
    ],
    correct_option_index: 0,
    evidence_quote:
      "close your notebook after each chapter and write down the main arguments from memory—a technique called active recall.",
    explanation_en:
      "Active recall means retrieving main ideas from memory without looking at your notes.",
    explanation_uz:
      "'Active recall' — daftar/kitobni yopib, asosiy g‘oyalarni xotiradan yozib chiqish usuli.",
  },
  {
    id: 20,
    section: "listening",
    difficulty: "C1",
    weight: 3.0,
    prompt:
      "What statistic does Dr. Carter mention to emphasize that students underuse academic support?",
    options: [
      "Only 12% of students complete midterm exams on time.",
      "Fewer than 15% of first-year students attend office hours before their first graded assignment.",
      "More than 25% of lecturers cancel their office hours.",
      "Half of first-year students never visit the library.",
    ],
    correct_option_index: 1,
    evidence_quote:
      "fewer than fifteen percent of first-year students ever attend office hours before their first graded assignment.",
    explanation_en:
      "She cites 'fewer than fifteen percent' to show how rarely freshmen visit office hours early.",
    explanation_uz:
      "1-kurs talabalarining 15 foizidan kamrog‘i birinchi baholanadigan ishdan oldin ustoz qabuliga (office hours) kirishi aytilgan.",
  },
];

export function getClientPlacementPayload() {
  return {
    title: "CefrPro Official Placement Test",
    duration_seconds: 12 * 60, // 12 minutes
    reading: {
      title: PLACEMENT_READING_TITLE,
      passage: PLACEMENT_READING_PASSAGE,
    },
    listening: {
      title: PLACEMENT_LISTENING_TITLE,
      transcript: PLACEMENT_LISTENING_TRANSCRIPT,
    },
    questions: PLACEMENT_QUESTIONS.map<ClientPlacementQuestion>((q) => ({
      id: q.id,
      section: q.section,
      difficulty: q.difficulty,
      prompt: q.prompt,
      options: q.options,
    })),
  };
}

export interface PlacementEvaluationResult {
  correctCount: number;
  totalQuestions: number;
  accuracyPercent: number;
  weightedScore: number;
  maxWeightedScore: number;
  weightedPercent: number;
  cefrLevel: "A2" | "B1" | "B1+" | "B2" | "B2+" | "C1";
  ieltsBand: string;
  recommendedExamLevel: "A2" | "B1" | "B2" | "C1";
  recommendedSkill: "Grammar" | "Reading" | "Listening";
  savedBadgeLabel: string;
  summaryUz: string;
  summaryEn: string;
  sectionBreakdown: Record<
    PlacementSection,
    { correct: number; total: number; percent: number }
  >;
  levelMastery: Record<
    PlacementDifficulty,
    { correct: number; total: number; percent: number }
  >;
  review: Array<{
    id: number;
    section: PlacementSection;
    difficulty: PlacementDifficulty;
    prompt: string;
    options: string[];
    userOptionIndex: number | null;
    correctOptionIndex: number;
    isCorrect: boolean;
    evidence_quote: string;
    explanation_en: string;
    explanation_uz: string;
  }>;
}

export function evaluatePlacementSubmission(
  answers: Record<string, number>
): PlacementEvaluationResult {
  let correctCount = 0;
  let weightedScore = 0;
  let maxWeightedScore = 0;

  const sectionAcc: Record<
    PlacementSection,
    { correct: number; total: number }
  > = {
    grammar: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
    listening: { correct: 0, total: 0 },
  };

  const levelAcc: Record<
    PlacementDifficulty,
    { correct: number; total: number }
  > = {
    A2: { correct: 0, total: 0 },
    B1: { correct: 0, total: 0 },
    B2: { correct: 0, total: 0 },
    C1: { correct: 0, total: 0 },
  };

  const review = PLACEMENT_QUESTIONS.map((q) => {
    const raw = answers[String(q.id)];
    const userOptionIndex =
      typeof raw === "number" && Number.isInteger(raw) ? raw : null;
    const isCorrect = userOptionIndex === q.correct_option_index;

    maxWeightedScore += q.weight;
    sectionAcc[q.section].total += 1;
    levelAcc[q.difficulty].total += 1;

    if (isCorrect) {
      correctCount += 1;
      weightedScore += q.weight;
      sectionAcc[q.section].correct += 1;
      levelAcc[q.difficulty].correct += 1;
    }

    return {
      id: q.id,
      section: q.section,
      difficulty: q.difficulty,
      prompt: q.prompt,
      options: q.options,
      userOptionIndex,
      correctOptionIndex: q.correct_option_index,
      isCorrect,
      evidence_quote: q.evidence_quote,
      explanation_en: q.explanation_en,
      explanation_uz: q.explanation_uz,
    };
  });

  const totalQuestions = PLACEMENT_QUESTIONS.length;
  const accuracyPercent = Math.round((correctCount / totalQuestions) * 100);
  const weightedPercent = Math.round((weightedScore / maxWeightedScore) * 100);

  let cefrLevel: PlacementEvaluationResult["cefrLevel"] = "A2";
  let ieltsBand = "4.0–4.5";
  let recommendedExamLevel: "A2" | "B1" | "B2" | "C1" = "A2";
  let summaryUz = "";
  let summaryEn = "";

  if (weightedPercent >= 88) {
    cefrLevel = "C1";
    ieltsBand = "7.5–8.0";
    recommendedExamLevel = "C1";
    summaryUz =
      "Ajoyib natija! Sizda kuchli akademik lug‘at, murakkab grammatika va chuqur tushunish bor. Endi C1 va IELTS Academic full mock testlariga e’tibor qarating.";
    summaryEn =
      "Outstanding! You demonstrate strong academic vocabulary, advanced grammar, and nuanced comprehension. Focus on C1 and IELTS Academic full mocks.";
  } else if (weightedPercent >= 74) {
    cefrLevel = "B2+";
    ieltsBand = "7.0";
    recommendedExamLevel = "C1";
    summaryUz =
      "Juda yaxshi B2+ daraja! C1 darajaga chiqishga juda yaqinsiz — C1 darajadagi Reading va Listening mashqlari sizni tez o‘stiradi.";
    summaryEn =
      "Strong Upper-Intermediate (B2+)! You are very close to C1—practicing C1 Reading & Listening will push you to Band 7.5+.";
  } else if (weightedPercent >= 58) {
    cefrLevel = "B2";
    ieltsBand = "6.0–6.5";
    recommendedExamLevel = "B2";
    summaryUz =
      "Ishonchli B2 daraja! CEFR Multilevel B2 sertifikati uchun yaxshi poydevor bor. Eng zaif bo‘limingizda muntazam mashq qiling.";
    summaryEn =
      "Solid B2 level! You have a dependable foundation for CEFR B2 / IELTS 6.5. Target your weakest skill below to accelerate.";
  } else if (weightedPercent >= 42) {
    cefrLevel = "B1+";
    ieltsBand = "5.5";
    recommendedExamLevel = "B2";
    summaryUz =
      "Yaxshi B1+ poydevor! Kundalik va o‘rta darajadagi matnlarni tushunasiz, endi B2 darajadagi akademik testlarga o‘tish vaqti keldi.";
    summaryEn =
      "Good B1+ foundation! You handle everyday English well and are ready to transition into B2 academic practice.";
  } else if (weightedPercent >= 26) {
    cefrLevel = "B1";
    ieltsBand = "5.0";
    recommendedExamLevel = "B1";
    summaryUz =
      "B1 daraja aniqlandi. Asosiy grammatika qoidalari va o‘rta darajadagi Reading/Listening testlarini har kuni 15 daqiqadan ishlab boring.";
    summaryEn =
      "B1 level detected. Build consistency with daily 15-minute B1 Grammar, Reading, and Listening sets.";
  } else {
    cefrLevel = "A2";
    ieltsBand = "4.0–4.5";
    recommendedExamLevel = "A2";
    summaryUz =
      "Boshlang‘ich A2 daraja. Xavotir olmang — A2 Grammar va qisqa Reading testlaridan boshlab, har bir yangi so‘zni Lug‘atimga saqlab boring!";
    summaryEn =
      "Elementary A2 level. Start with A2 Grammar & short Reading sets, and save new words to Vocabulary as you review.";
  }

  const sectionBreakdown = {
    grammar: {
      ...sectionAcc.grammar,
      percent: Math.round(
        (sectionAcc.grammar.correct / sectionAcc.grammar.total) * 100
      ),
    },
    reading: {
      ...sectionAcc.reading,
      percent: Math.round(
        (sectionAcc.reading.correct / sectionAcc.reading.total) * 100
      ),
    },
    listening: {
      ...sectionAcc.listening,
      percent: Math.round(
        (sectionAcc.listening.correct / sectionAcc.listening.total) * 100
      ),
    },
  };

  const levelMastery = {
    A2: {
      ...levelAcc.A2,
      percent: Math.round((levelAcc.A2.correct / levelAcc.A2.total) * 100),
    },
    B1: {
      ...levelAcc.B1,
      percent: Math.round((levelAcc.B1.correct / levelAcc.B1.total) * 100),
    },
    B2: {
      ...levelAcc.B2,
      percent: Math.round((levelAcc.B2.correct / levelAcc.B2.total) * 100),
    },
    C1: {
      ...levelAcc.C1,
      percent: Math.round((levelAcc.C1.correct / levelAcc.C1.total) * 100),
    },
  };

  const skillPairs: Array<{
    skill: "Grammar" | "Reading" | "Listening";
    percent: number;
  }> = [
    { skill: "Grammar", percent: sectionBreakdown.grammar.percent },
    { skill: "Reading", percent: sectionBreakdown.reading.percent },
    { skill: "Listening", percent: sectionBreakdown.listening.percent },
  ];
  skillPairs.sort((a, b) => a.percent - b.percent);
  const recommendedSkill = skillPairs[0].skill;

  return {
    correctCount,
    totalQuestions,
    accuracyPercent,
    weightedScore: Number(weightedScore.toFixed(1)),
    maxWeightedScore: Number(maxWeightedScore.toFixed(1)),
    weightedPercent,
    cefrLevel,
    ieltsBand,
    recommendedExamLevel,
    recommendedSkill,
    savedBadgeLabel: `CEFR ${cefrLevel} • IELTS ${ieltsBand}`,
    summaryUz,
    summaryEn,
    sectionBreakdown,
    levelMastery,
    review,
  };
}
