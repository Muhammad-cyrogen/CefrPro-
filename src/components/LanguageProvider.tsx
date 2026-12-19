"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLang = "uz" | "en";

const DICTIONARY: Record<AppLang, Record<string, string>> = {
  uz: {
    "nav.dashboard": "Bosh sahifa",
    "nav.practice": "Mashqlar",
    "nav.placement": "Daraja testi",
    "nav.writing": "Writing AI",
    "nav.speaking": "Speaking AI",
    "nav.mistakes": "Xatolarim",
    "nav.vocabulary": "Lug‘atim",
    "nav.leaderboard": "Reyting",
    "nav.pricing": "Tariflar",
    "nav.pro": "Pro (Bepul)",
    "nav.teacher": "Ustoz",
    "nav.admin": "Admin",
    "nav.signIn": "Kirish",
    "nav.getStarted": "Boshlash",
    "nav.signOut": "Chiqish",

    "dash.greeting": "Salom",
    "dash.ready": "Darajangizni oshirishga tayyormisiz?",
    "dash.subtitle":
      "Imtihon turini tanlang — avval tayyor Test Bankdan, topilmasa Gemini AI orqali soniyalar ichida yangi test yaratiladi.",
    "dash.estLevel": "Taxminiy daraja",
    "dash.avgAcc": "O‘rtacha aniqlik",
    "dash.rank": "Reytingdagi o‘rin",
    "dash.dailyLimit": "Kunlik AI limit",
    "dash.sharedUnlimited": "PRO Promo • Cheksiz AI testlar",
    "dash.genTitle": "1 Bosishda AI Test Generator",
    "dash.genSub": "Quyidagi tugmalarni tanlab vaqtli imtihonni darhol boshlang",
    "dash.step1": "1. Imtihon va daraja",
    "dash.step2": "2. Bo‘lim (Skill)",
    "dash.step3": "3. Mavzu",
    "dash.step4": "4. Savollar soni",
    "dash.launch": "Testni boshlash",
    "dash.preparing": "Imtihon tayyorlanmoqda...",
    "dash.forceFresh": "Yangi AI test yaratish",
    "dash.archiveTitle": "2020–2026 Real Imtihon Mavzulari Arxivi",
    "dash.archiveSub":
      "IELTS va O‘zbekiston CEFR Multilevel imtihonlarida ko‘p uchragan mavzular asosida",
    "dash.analyticsTitle": "Natijalar Analitikasi va Tayyorlik",
    "dash.weakest": "Eng zaif yo‘nalish",
    "dash.recentTrend": "Oxirgi testlar dinamikasi",
    "dash.qTypeAcc": "Savol turlari bo‘yicha aniqlik",
    "dash.readiness": "Imtihonga tayyorlik",
    "dash.teacherGroups": "Ustoz guruhlari va Uy vazifalari",
    "dash.teacherGroupsSub":
      "Ustozingiz bergan guruh kodini (masalan CEFR-2026) kiriting",
    "dash.joinGroup": "Qo‘shilish",
    "dash.recentHistory": "Oxirgi ishlangan testlar",
    "dash.noHistory":
      "Hali test ishlanmagan. Yuqoridan birinchi AI testingizni boshlang!",
    "dash.smartReview": "Tahlilni ko‘rish",
    "dash.placementBadge": "Darajani aniqlash testi • 10 daqiqa",
    "dash.placementTitle": "Aniq CEFR va IELTS darajangizni bilib oling",
    "dash.placementSub":
      "20 ta savol (Grammar, Reading, Listening) orqali A2–C1 darajangiz va eng zaif bo‘limingiz avtomatik aniqlanadi.",
    "dash.placementCta": "Daraja testini boshlash",
    "dash.placementDone": "Aniqlangan daraja:",
    "dash.placementRetake": "Qayta tekshirish",

    "login.title": "CefrPro’ga xush kelibsiz",
    "login.sub": "Login va parolingiz bilan tizimga kiring",
    "login.username": "Login (Username)",
    "login.password": "Parol",
    "login.forgot": "Parolni unutdingizmi?",
    "login.submit": "Kirish",
    "login.signingIn": "Kirilmoqda...",
    "login.newUser": "Hali ro‘yxatdan o‘tmadingizmi?",
    "login.createAccount": "Bepul akkaunt ochish",

    "reg.title": "CefrPro akkaunt ochish",
    "reg.sub": "Tezkor kirish — email tasdiqlash shart emas",
    "reg.firstName": "Ism",
    "reg.lastName": "Familiya",
    "reg.username": "Login (Username)",
    "reg.telegram": "Telegram username",
    "reg.optional": "Ixtiyoriy (tiklash uchun)",
    "reg.password": "Parol",
    "reg.submit": "Bepul ro‘yxatdan o‘tish",
    "reg.creating": "Yaratilmoqda...",
    "reg.already": "Akkauntingiz bormi?",
    "reg.signIn": "Kirish",

    "lb.badge": "Adolatli Koeffitsientli Reyting",
    "lb.title": "CefrPro O‘quvchilar Reytingi",
    "lb.sub":
      "Qiyinlik koeffitsienti: A2 (1.0x) • B1 (1.5x) • B2 (2.0x) • C1 / IELTS (3.0x).",

    "pricing.badge": "CefrPro Tariflari",
    "pricing.title": "Cheksiz AI Imtihon Imkoniyatlari",
    "pricing.sub":
      "Hozir Launch Promo doirasida PRO tarifining barcha imkoniyatlari hamma uchun 0 UZS (bepul)!",
  },
  en: {
    "nav.dashboard": "Dashboard",
    "nav.practice": "Practice",
    "nav.placement": "Placement Test",
    "nav.writing": "Writing AI",
    "nav.speaking": "Speaking AI",
    "nav.mistakes": "Mistakes",
    "nav.vocabulary": "Vocabulary",
    "nav.leaderboard": "Leaderboard",
    "nav.pricing": "Pricing",
    "nav.pro": "Pro (Free)",
    "nav.teacher": "Teacher",
    "nav.admin": "Admin",
    "nav.signIn": "Sign In",
    "nav.getStarted": "Get Started",
    "nav.signOut": "Sign Out",

    "dash.greeting": "Hello",
    "dash.ready": "Ready to level up?",
    "dash.subtitle":
      "Select your target exam below — we serve verified tests from the Shared Bank first and generate fresh AI exams with Gemini.",
    "dash.estLevel": "Estimated Level",
    "dash.avgAcc": "Average Accuracy",
    "dash.rank": "Leaderboard Rank",
    "dash.dailyLimit": "Daily AI Limit",
    "dash.sharedUnlimited": "PRO Promo • Unlimited AI Exams",
    "dash.genTitle": "1-Click AI Exam Generator",
    "dash.genSub": "Tap pills below to launch an authentic timed exam immediately",
    "dash.step1": "1. Exam & Target Level",
    "dash.step2": "2. Skill Module",
    "dash.step3": "3. Topic Focus",
    "dash.step4": "4. Exam Length",
    "dash.launch": "Launch Exam",
    "dash.preparing": "Preparing Your Exam...",
    "dash.forceFresh": "Force Fresh AI Test",
    "dash.archiveTitle": "2020–2026 Real Exam Topics Archive",
    "dash.archiveSub":
      "Original exam-style packs modeled on recurring IELTS & Uzbekistan CEFR Multilevel themes",
    "dash.analyticsTitle": "Performance Analytics & Readiness",
    "dash.weakest": "Weakest area",
    "dash.recentTrend": "Recent Accuracy Trend",
    "dash.qTypeAcc": "Accuracy by Question Type",
    "dash.readiness": "Exam Readiness",
    "dash.teacherGroups": "My Teacher Groups & Homework",
    "dash.teacherGroupsSub":
      "Enter your teacher's Join Code (e.g. CEFR-2026) to sync progress & receive homework",
    "dash.joinGroup": "Join Group",
    "dash.recentHistory": "Recent Exam History",
    "dash.noHistory":
      "No completed exams yet. Launch your first AI test above!",
    "dash.smartReview": "Smart Review",
    "dash.placementBadge": "Official Placement Test • 10 min",
    "dash.placementTitle": "Not sure of your exact CEFR or IELTS level?",
    "dash.placementSub":
      "Take our 20-question diagnostic (Grammar, Reading, Listening) to pinpoint your A2–C1 level and weakest skill.",
    "dash.placementCta": "Take Placement Test",
    "dash.placementDone": "Diagnosed Level:",
    "dash.placementRetake": "Retake Test",

    "login.title": "Welcome back to CefrPro",
    "login.sub": "Sign in with your username and password",
    "login.username": "Username",
    "login.password": "Password",
    "login.forgot": "Forgot password?",
    "login.submit": "Sign In",
    "login.signingIn": "Signing in...",
    "login.newUser": "New to CefrPro?",
    "login.createAccount": "Create a free account",

    "reg.title": "Create your CefrPro account",
    "reg.sub": "Instant access — no email verification required",
    "reg.firstName": "First Name",
    "reg.lastName": "Last Name",
    "reg.username": "Username (Login)",
    "reg.telegram": "Telegram Username",
    "reg.optional": "Optional (for recovery)",
    "reg.password": "Password",
    "reg.submit": "Create Free Account",
    "reg.creating": "Creating account...",
    "reg.already": "Already registered?",
    "reg.signIn": "Sign in here",

    "lb.badge": "Fair Weighted Ranking System",
    "lb.title": "CefrPro Student Leaderboard",
    "lb.sub":
      "Difficulty multipliers reward real mastery: A2 (1.0x) • B1 (1.5x) • B2 (2.0x) • C1 / IELTS (3.0x).",

    "pricing.badge": "CefrPro Subscription Plans",
    "pricing.title": "Unlock Unlimited AI Exam Mastery",
    "pricing.sub":
      "All PRO features are currently 0 UZS (Free Launch Promo) for every student!",
  },
};

interface LanguageContextValue {
  lang: AppLang;
  setLang: (lang: AppLang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "uz",
  setLang: () => {},
  toggleLang: () => {},
  t: (key) => DICTIONARY.uz[key] ?? key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLang>("uz");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("cefrpro-lang");
      if (saved === "en" || saved === "uz") {
        setLangState(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  function setLang(next: AppLang) {
    setLangState(next);
    try {
      window.localStorage.setItem("cefrpro-lang", next);
    } catch {
      // ignore
    }
  }

  function toggleLang() {
    setLang(lang === "uz" ? "en" : "uz");
  }

  function t(key: string): string {
    return DICTIONARY[lang][key] ?? DICTIONARY.en[key] ?? key;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
