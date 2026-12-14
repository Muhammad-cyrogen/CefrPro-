# TEXNIK TOPSHIRIQ (TZ v4.0 — Production & Scale-Ready)
## Loyiha: CefrPro — AI CEFR & IELTS Exam Preparation Platform

## 1. Loyiha Maqsadi va Arxitektura
**Maqsad:** CEFR Multilevel (`A2`, `B1`, `B2`, `C1`) va IELTS (`Academic`, `General`) imtihonlarining **Reading**, **Listening**, **Grammar & Vocabulary** bo‘limlari bo‘yicha AI yordamida real imtihon testlarini generatsiya qiluvchi, serverda tekshirib `evidence_quote` bilan tushuntirib beruvchi hamda adolatli reyting va admin nazoratiga ega bepul veb-platforma.

- **Framework:** Next.js 15 (App Router), React 19, TypeScript 5, Tailwind CSS 3.4, Lucide Icons, Zod.
- **Database & Storage:** Supabase (PostgreSQL + RLS + SQL RPC + Storage) / Cloudflare R2 (katta audio trafikda).
- **AI Engine:** Google Gemini API (`gemini-2.5-flash` — Structured JSON Output) + 3-Part Full Mock.
- **Audio:** Rasmiy TTS API (Gemini TTS / Google Cloud TTS) orqali dialogli 64 kbps mono MP3 kesh + Web Speech API zaxira.
- **Security & Hosting:** `scrypt` + HMAC-SHA256 `HttpOnly` cookie, IP Rate-Limiting, Vercel Serverless (`maxDuration = 60s`), Vercel Cron Keep-Alive.
- **QA:** Vitest (unit) + Playwright (E2E).

## 2. Dizayn Tizimi (Custom Slate-Navy, Dark & Light Mode, Responsive)
- `#06141B` (Deepest Navy-Black), `#11212D` (Dark Slate Surface), `#253745` (Muted Steel), `#4A5C6A` (Secondary Text), `#9BA8AB` (Cool Silver-Grey), `#CCD0CF` (Soft Mist Light Background).
- Semantik ranglar: Primary `#2563EB` / `#0F969C`, Success `#10B981`, Error `#EF4444`, Flag/Warning `#F59E0B`, Evidence Highlight `#FEF08A` (`#06141B` matn bilan).
- Tipografiya: `Plus Jakarta Sans`, `tabular-nums`, Reading `17px` / `1.75` line-height + `A-/A+` boshqaruvi.

## 3. Funksional Talablar
1. **Auth, Rate-Limit & Telegram Tiklash:** Login/Register (ko‘zcha tugmasi bilan), IP rate-limit, fail-fast `SESSION_SECRET`, Telegram Bot Webhook (`/api/telegram/webhook`) orqali OTP parol tiklash.
2. **AI Generator, 3-Part Full Mock & SQL Shared Bank:** `mcq`, `tfng`, `gap_fill`, `matching`, `multi_select` savol turlari; 40 savollik Full Mock 3 ta alohida Passage (`13+13+14`) sifatida 100% AI generatsiya; PostgreSQL `NOT EXISTS` Shared Test Bank (20 talik limit yo‘q); kunlik 3 ta limit; 2 bosqichli `evidence_quote` validatsiyasi.
3. **Real MP3 Listening:** Speaker-tagged (`M`/`F`) dialog MP3 kesh + Real Exam Mode (1 marta tinglash) va Practice Mode (`-10s/+10s`, `0.8x–1.2x`).
4. **Exam UI & Server Taymer:** 50/50 split-screen, `test_attempts` orqali server-side `expires_at` nazorati va draft auto-save, mobil `Passage | Questions` tablari.
5. **Halol Baholash (`estimateGrade` v2) & Smart Review:** Test darajasi (`level`) chegarasiga bog‘langan baholash (A2 testidan C1 chiqmaydi), qisqa mashq ogohlantirishi, savol bosilganda matnda `#FEF08A` iqtibosga scroll + inglizcha/o‘zbekcha tushuntirish.
6. **Retention vositalari:** Xatolar Banki (`/mistakes`), Click-to-Translate & Shaxsiy Lug‘at (`/vocabulary`), Streak & Maqsad.
7. **Scale Leaderboard & Admin Inline Editor:** SQL `GROUP BY` + Pagination (`50 ta/sahifa`), Admin panelda shikoyat qilingan savolni joyida tahrirlash va **"Verified ✓"** berish.
8. **Infra & QA:** `/api/cron/keep-alive` (har 3 kunda Supabase ping), Vitest + Playwright testlari.

## 4. Amalga Oshirish Qadamlari
To‘liq qadamlar va bajarilish holati ildiz papkadagi `PROGRESS.md` faylida yuritiladi.
