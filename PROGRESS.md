# CefrPro — Loyiha Holati va Rivojlantirish Rejasi (Progress Tracker)

> **Holat:** 1-FAZA (MVP) va 2-FAZA (TZ v4.0 barcha 7 qadami) **100% yakunlandi!**

---

## Joriy Holat (Live)
- **Loyiha nomi:** CefrPro (AI CEFR & IELTS Exam Preparation Platform)
- **Jonli sayt (Vercel):** https://cefrpro-psi.vercel.app/
- **GitHub repolar:**
  - `origin`: `https://github.com/Muhammad-cyrogen/CefrPro-.git`
  - `vercel-repo` (Vercel’ga ulangan): `https://github.com/Muhammad-cyrogen/cefrpro.git`

---

## 1-FAZA: MVP (Yakunlangan — 100%)
- [x] Next.js 15 App Router, React 19, TypeScript 5, Tailwind CSS 3.4 loyiha poydevori (`74ac6da`)
- [x] Custom Slate-Navy Dark/Light tema palitrasi (`#06141B`, `#11212D`, `#253745`, `#4A5C6A`, `#9BA8AB`, `#CCD0CF`) va responsive dizayn
- [x] Supabase PostgreSQL sxemasi (`supabase/schema.sql`) + RLS + Dual Demo/Supabase data store (`src/lib/db.ts`)
- [x] Auth (`/login`, `/register`, Show/Hide parol ko‘zchasi, `scrypt` hash, HMAC-SHA256 `HttpOnly` cookie, Middleware)
- [x] Gemini `gemini-2.5-flash` Structured JSON generator + `evidence_quote` validatsiyasi + Shared Test Bank + kunlik 3 ta limit (`cfa0fd7`)
- [x] Landing (`/`), 1-Click Pill Dashboard (`/dashboard`) (`f8eca65`)
- [x] 50/50 Split-Screen Exam UI (`/exam/[id]`) + Smart Review & AI Evidence Highlighting (`/exam/[id]/result`) (`f7df3ad`)
- [x] Weighted Leaderboard (`/leaderboard`) + Protected Admin Panel (`/admin`) (`2dc009f`)
- [x] Vercel serverless demo slug ID, session recovery va jonli tekshiruv (`75bb384`, `7299f34`)

---

## 2-FAZA: TZ v4.0 — Production & Scale-Ready (Yakunlangan — 100%)

### [x] 1-qadam: Kritik Tuzatishlar — Baholash Bug’i, Server Taymer va Xavfsizlik (`e1cb46e`)
- [x] `src/lib/scoring.ts`: `estimateGrade` ni testning `level` chegarasi va savol soniga moslab qayta yozish
- [x] `test_attempts` server-side taymer + `PATCH /api/tests/[id]/attempt` draft auto-save
- [x] IP Rate-Limiter (`src/lib/rate-limit.ts`) + production `SESSION_SECRET` tekshiruvi

### [x] 2-qadam: Scale Bazasi — SQL Shared Bank, SQL Leaderboard va Keep-Alive Cron (`e33cc89`)
- [x] PostgreSQL RPC funksiyalari (`get_unattempted_test`, `get_leaderboard_page`, `get_admin_skill_stats`)
- [x] `/leaderboard` va `/admin` ga sahifalash (`Next / Prev`) va qidiruv qo‘shish
- [x] `src/app/api/cron/keep-alive/route.ts` + `vercel.json` cron

### [x] 3-qadam: Admin Inline Question Editor va "Verified ✓" Tizimi (`87c9017`)
- [x] `GET / PATCH /api/admin/tests/[id]` + Admin Panel’da "Edit Question" modali va "Verified ✓" belgilash

### [x] 4-qadam: 100% AI 3-Part Full Mock (40 savol) va Yangi Savol Turlari
- [x] `matching` (Matching Headings) va `multi_select` (Choose TWO) savol turlari + server tekshiruvi
- [x] `Full Mock (40)` uchun 3 ta alohida parallel AI Part (`13 + 13 + 14`) + `Part 1 | Part 2 | Part 3` tablari

### [x] 5-qadam: Real MP3 Listening Pipeline (Dialogli TTS → Storage)
- [x] `src/lib/tts.ts`: Speaker-tagged (`female`/`male`) dialog MP3 generatsiya (Google Cloud TTS) + Supabase Storage (`listening-audio`) kesh
- [x] Listening pleyerida tezlik boshqaruvi (`0.8x`, `1.0x`, `1.2x`)

### [x] 6-qadam: O‘quvchini Ushlab Qolish — Xatolar Banki, Lug‘at va Streak
- [x] `saved_vocabulary` jadvali + `users.streak_days`, `last_streak_date`, `target_goal`
- [x] `/mistakes` (Xatolar Banki), `/vocabulary` (Shaxsiy lug‘at + Flashcard + talaffuz) va Dashboard’da Streak

### [x] 7-qadam: Telegram Bot Parol Tiklash va Avtomatik Testlar
- [x] `POST /api/telegram/webhook`, `POST /api/auth/reset-password`, `/forgot-password` (6 xonali OTP parol tiklash)
- [x] `tests/core.test.mjs` (`npm test` — unit testlar: `scoring`, `crypto-utils`, `rate-limit`)

---

## Ish Jurnali (Session Log)
- **2026-12-14:** 1-FAZA (MVP) va 2-FAZA (TZ v4.0 barcha 7 qadami) to‘liq bajarildi, unit testlar (`npm test` 6/6), TypeScript (`npm run typecheck`) va production build (`npm run build` 25/25 route) 0 xato bilan o‘tdi hamda ikkala GitHub repoga (`CefrPro-` va `cefrpro`, commit `ba5a8ef`) push qilindi.

---

## Keyingi Sessiyada Davom Ettirish Joyi (Hozirgi To‘xtash Nuqtasi)
- **🎉 100% LIVE PRODUCTION!**
  - **Supabase (`cefrpro`):** `schema.sql` + `service_role` ruxsatlari muvaffaqiyatli qo‘llandi.
  - **Google Gemini (`gemini-2.5-flash`):** `GEMINI_API_KEY` ulandi.
  - **Vercel (`https://cefrpro-psi.vercel.app/`):** Barcha 5 ta Environment Variable (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `SESSION_SECRET`) saqlandi, `ba5a8ef` commit **Ready (Production)** va jonli saytda real ro‘yxatdan o‘tish + DB UUID test ochilishi 100% tasdiqlandi!
- **Ixtiyoriy kelajakdagi qo‘shimchalar (shart emas):**
  - `GOOGLE_CLOUD_TTS_API_KEY` + Supabase `listening-audio` bucket (real MP3 Listening uchun)
  - `TELEGRAM_BOT_TOKEN` (Telegram orqali OTP parol tiklash uchun)

---

## 3-FAZA: v5.0 — To‘liq Tijorat EdTech SaaS Rejasi (`docs/TZ_v5.md`)

### [x] 1-qadam: 2020–2026 Real Exam Archive, AI Writing Grader (`/writing`) va Advanced Analytics
- [x] `src/lib/exam-archive.ts`: 2020–2026 yillardagi eng ko‘p tushgan IELTS & CEFR Multilevel Reading/Listening/Writing mavzulari arxivi
- [x] `supabase/schema.sql`: `writing_submissions` jadvali + RLS + `service_role` ruxsatlari
- [x] `src/lib/writing.ts` & `/api/writing`: Gemini `2.5-flash` 4-mezonli Writing Grader (Task, Coherence, Lexis, Grammar + xato jumlalar tuzatishi + C1 namunaviy versiya + O‘zbekcha maslahat)
- [x] `src/app/writing/page.tsx`: Vaqtli yozish interfeysi, so‘z sanagich, 2020–2026 prompt tanlovi va baholash tarixi
- [x] `/api/analytics` & Dashboard Analytics: Haftalik o‘sish grafigi, ko‘nikmalar va savol turlari (`MCQ`, `TFNG`, `Gap Fill`, `Matching`) bo‘yicha zaifliklar hamda 2020–2026 Archive bo‘limi

### [x] 2-qadam: Teacher Dashboard (`/teacher`) — O‘quv Markazlari (B2B) uchun
- [x] `role = 'teacher'` qo‘shish hamda `classrooms`, `classroom_members` va `classroom_assignments` jadvallari
- [x] Ustoz guruh (`CEFR B2 Morning Group`) ochishi, taklif kodi (`CEFR-XXXX`) orqali o‘quvchilarni ulashi va Admin’dan 1 bosishda Teacher berish
- [x] Guruhga uy vazifasi biriktirish, o‘quvchilarning R/L/G/Writing natijalarini va yozgan insholarini tekshirib turish

### [x] 3-qadam: AI Speaking Simulator (`/speaking`)
- [x] Part 1 / Part 2 (1 daqiqa tayyorgarlik + 2 daqiqa nutq) / Part 3 & CEFR Speaking real imtihon simulyatori
- [x] Brauzer mikrofoni (`MediaRecorder` + jonli `SpeechRecognition`) orqali audio yozish + Gemini multimodal audio tahlil (Fluency, Pronunciation, Grammar, Vocabulary bo‘yicha Band/CEFR baho, O‘zbekcha maslahat va C1 model javob)
- [x] `speaking_submissions` jadvali (Supabase)

### [x] 4-qadam: Subscription (Free / Pro) va Payment System
- [x] `users.plan`, `users.plan_expires_at` va `payments` jadvali (`manual | payme | click`)
- [x] Free vs Pro tarif sahifasi (`/pricing`) va Pro uchun cheksiz AI generatsiya imtiyozi (Launch Promo: `0 UZS` bepul, `@franklin_toga`)
- [x] Admin Panel’dan 1 tugma bilan 30 kunlik Pro yoqish (`Crown` tugmasi) + O‘zbekiston uchun **Payme / Click** tayyor webhook (`/api/payments/webhook`)

### [x] 5-qadam (v5.1): O‘zbek Tili (`UZ | EN`), Ixcham Navbar, Gemini Parser & Tezlik Optimizatsiyasi
- [x] `LanguageProvider` (`UZ | EN` interfeys almashtirgich — standart `UZ`, imtihon matnlari `EN`)
- [x] Ixcham guruhlangan Navbar (`Mashqlar ▾` dropdown)
- [x] Resilient Gemini Reading/Listening Zod parser + Archive aniq sarlavha (`pack.title`)
- [x] `getUserAnalytics` N+1 SQL batch optimizatsiyasi
- [x] Smart Review’da matndan 1 bosishda so‘z saqlash (Quick Save Word) + Git repodan ortiqcha fayllarni tozalash

### [x] 6-qadam (v5.2): Rasmiy CEFR & IELTS Darajani Aniqlash Testi (`/placement`)
- [x] 20 ta bosqichma-bosqich qiyinlashuvchi savollar banki (`src/lib/placement-bank.ts`): Grammar & Vocab (10), Mini Reading (5), Mini Listening (5)
- [x] `/api/placement` (`GET` anti-cheat payload + `POST` koeffitsientli diagnostika va `users.target_goal` ga avtomatik saqlash)
- [x] Interaktiv `/placement` sahifasi: taymer, bo‘lim tablari, `A-/A+` Reading, Web Speech API Listening pleyeri (`0.85x–1.15x`), CEFR/IELTS natija kartasi, zaif bo‘lim tavsiyasi va 20 ta savol tahlili
- [x] Dashboard diagnostika banneri va Navbar (`Mashqlar ▾` -> `Daraja testi`) integratsiyasi (`UZ | EN`)
