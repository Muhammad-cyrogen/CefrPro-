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
- **Kod:** 100% tayyor va Vercel’da jonli (`https://cefrpro-psi.vercel.app/`).
- **Qolgan yagona ish — Live Kalitlarni Ulash (5 daqiqa):**
  1. **Supabase** (`https://supabase.com/dashboard`): `cefrpro` loyihasi ochilgan/yaratilganini tekshirish, SQL Editor’da `supabase/schema.sql` ni ishga tushirish va `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` ni olish.
  2. **Google AI Studio** (`https://aistudio.google.com/api-keys`): `GEMINI_API_KEY` ni nusxalash.
  3. **Vercel** (`https://vercel.com/m-f38e/cefrpro/settings/environment-variables`): yuqoridagi 4 ta kalit + `SESSION_SECRET` (32+ belgili maxfiy satr) ni qo‘shib **Redeploy** bosish.
  4. **Tekshiruv:** `https://cefrpro-psi.vercel.app/dashboard` da *"Demo Fallback Bank • Local Demo DB"* yozuvi yo‘qolganini tasdiqlash.
