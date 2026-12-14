# CefrPro — Loyiha Holati va Rivojlantirish Rejasi (Progress Tracker)

> **Keyingi sessiya uchun ko‘rsatma:** Yangi suhbat boshlaganda ushbu `PROGRESS.md` va `docs/TZ_v4.md` fayllarini o‘qib, birinchi bajarilmagan `[ ]` qadamdan davom eting. Har bir qadam tugagach ushbu faylni yangilab, ikkala GitHub remote’ga (`origin` va `vercel-repo`) push qiling.

---

## Joriy Holat (Live)
- **Loyiha nomi:** CefrPro (AI CEFR & IELTS Exam Preparation Platform)
- **Jonli sayt (Vercel):** https://cefrpro-psi.vercel.app/
- **GitHub repolar:**
  - `origin`: `https://github.com/Muhammad-cyrogen/CefrPro-.git`
  - `vercel-repo` (Vercel’ga ulangan): `https://github.com/Muhammad-cyrogen/cefrpro.git`
- **Oxirgi deploy qilingan commit:** `7299f34` (Ready, jonli tekshirilgan)
- **Baza & AI holati:** Hozircha Vercel’da Demo/Fallback rejimda ishlayapti (`SUPABASE_SERVICE_ROLE_KEY` va `GEMINI_API_KEY` kiritilishi bilan 100% real Supabase + Gemini 2.5 Flash rejimiga o‘tadi).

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

## 2-FAZA: TZ v4.0 — Production & Scale-Ready (7 ta Qadam)

### [x] 1-qadam: Kritik Tuzatishlar — Baholash Bug’i, Server Taymer va Xavfsizlik
- [x] `src/lib/scoring.ts`: `estimateGrade` ni testning `level` chegarasi (`A2` → max `A2+`, `B1` → max `B1+`, ...) va savol soniga (10/20 vs 40) moslab qayta yozish
- [x] `test_attempts` jadvalini `/api/tests/[id]`, `PATCH /api/tests/[id]/attempt` va `/api/tests/[id]/submit` ga ulash (server-side `started_at` / `expires_at` nazorati + draft auto-save)
- [x] IP Rate-Limiter (`src/lib/rate-limit.ts`) yaratib `/api/auth/login`, `/api/auth/register`, `/api/tests/generate` ga ulash
- [x] `src/lib/auth.ts`: production’da `SESSION_SECRET` yo‘qligini tekshirish va ogohlantirish

### [x] 2-qadam: Scale Bazasi — SQL Shared Bank, SQL Leaderboard va Keep-Alive Cron
- [x] `supabase/schema.sql`: PostgreSQL RPC funksiyalari (`get_unattempted_test` — `NOT EXISTS`, `get_leaderboard_page` — `GROUP BY` + pagination, `get_admin_skill_stats`)
- [x] `src/lib/db.ts`: `limit(20)` cheklovini olib tashlab SQL RPC’ga o‘tkazish
- [x] `/leaderboard` va `/admin` ga sahifalash (`Next / Prev`) va qidiruv qo‘shish
- [x] `src/app/api/cron/keep-alive/route.ts` + `vercel.json` cron (Supabase Free 7 kunlik uyqu oldini olish)

### [x] 3-qadam: Admin Inline Question Editor va "Verified ✓" Tizimi
- [x] `GET / PATCH /api/admin/tests/[id]` route: bitta savolni joyida tahrirlash va `status = 'verified'` qilish
- [x] `src/app/admin/page.tsx`: Reported Questions yonida "Edit Question" modali (prompt, options, correct_answer, evidence_quote, explanation_en/uz) + "Save Fix & Close Report"

### [ ] 4-qadam: 100% AI 3-Part Full Mock (40 savol) va Yangi Savol Turlari
- [ ] `src/types/index.ts` va `src/lib/gemini.ts`: `matching` (Matching Headings) va `multi_select` (Choose TWO) savol turlarini qo‘shish
- [ ] `Full Mock (40)` uchun 3 ta alohida Passage (`13 + 13 + 14`) AI generatsiya pipeline (statik fallback yopishtirmasdan)
- [ ] Exam UI va Smart Review’da `Part 1 | Part 2 | Part 3` tablari hamda yangi savol turlari renderingi

### [ ] 5-qadam: Real MP3 Listening Pipeline (Dialogli TTS → Storage)
- [ ] Listening transcript’ni speaker’larga (`M`/`F`) ajratish + rasmiy TTS API (Gemini TTS / Google Cloud TTS) orqali 64 kbps mono MP3 generatsiya va Supabase Storage / Cloudflare R2 ga yuklash
- [ ] Listening pleyerga tezlik boshqaruvi (`0.8x`, `1.0x`, `1.2x`) va yuklanish holatini qo‘shish

### [ ] 6-qadam: O‘quvchini Ushlab Qolish — Xatolar Banki, Lug‘at va Streak
- [ ] `supabase/schema.sql`: `saved_vocabulary` jadvali + `users.streak_days`, `users.target_goal` ustunlari
- [ ] Smart Review’da Click-to-Translate + Save Word popover
- [ ] Yangi sahifalar: `/mistakes` (Xatolar Banki) va `/vocabulary` (Shaxsiy lug‘at + flashcard) + Dashboard’da Streak kartasi

### [ ] 7-qadam: Telegram Bot Parol Tiklash va Avtomatik Testlar (`Vitest` + `Playwright`)
- [ ] `POST /api/telegram/webhook` + `/forgot-password` sahifasi (6 xonali OTP bilan parol tiklash)
- [ ] `Vitest` unit testlari (`scoring`, `auth`, `rate-limit`) + `Playwright` E2E test to‘plami

---

## Ish Jurnali (Session Log)
- **2026-12-14 (2-FAZA, 1-qadam yakunlandi):** Darajaga bog‘langan `estimateGrade`, `test_attempts` server-side taymer + `PATCH /api/tests/[id]/attempt` draft sync, IP Rate-Limiting (`src/lib/rate-limit.ts`) va `SESSION_SECRET` production tekshiruvi qo‘shildi (`e1cb46e`).
- **2026-12-14 (2-FAZA, 2-qadam yakunlandi):** PostgreSQL RPC funksiyalari (`get_unattempted_test`, `get_leaderboard_page`, `get_admin_skill_stats`), `/leaderboard` va `/admin` sahifalash/qidiruv hamda `/api/cron/keep-alive` Vercel Cron qo‘shildi (`e33cc89`).
- **2026-12-14 (2-FAZA, 3-qadam yakunlandi):** Admin Inline Question Editor (`GET/PATCH /api/admin/tests/[id]`) + "Verified ✓" tizimi qo‘shildi. **Keyingi qadam: 2-FAZA, 4-qadam (100% AI 3-Part Full Mock 40 savol va `matching` / `multi_select` savol turlari).**
