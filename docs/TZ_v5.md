# TEXNIK TOPSHIRIQ (TZ v5.0 — Full-Suite AI EdTech Platform)
## Loyiha: CefrPro — AI CEFR & IELTS Exam Preparation Platform

---

## 1. Loyiha Maqsadi va Hozirgi Holat
**Maqsad:** O‘zbekistonlik o‘quvchilar va ustozlar uchun **CEFR Multilevel (`A2–C1`)** hamda **IELTS (`Academic`, `General`)** imtihonlarining **Reading, Listening, Grammar & Vocabulary, Writing** (va kelajakda Speaking) bo‘limlarini to‘liq qamrab oluvchi, 2020–2026 yillardagi real imtihon mavzulari va formatiga mos AI platforma.

* **Jonli sayt:** `https://cefrpro-psi.vercel.app/`
* **Stack:** Next.js 15 (App Router), React 19, TypeScript 5, Tailwind CSS 3.4 (Custom Slate-Navy Dark/Light), Supabase PostgreSQL + RLS + SQL RPC, Google Gemini (`gemini-2.5-flash`), Vercel Serverless.

---

## 2. TZ v5.0 Yangi Funksional Modullari (3-FAZA)

### A. 2020–2026 Real Exam Format & Topics Archive (100% Qonuniy & Original)
* 2020–2026 yillarda IELTS va O‘zbekiston CEFR Multilevel imtihonlarida eng ko‘p uchragan akademik va kundalik mavzular (yil va imtihon turi bo‘yicha filtrlangan: *2020, 2021, 2022, 2023, 2024, 2025–2026*).
* Dashboard’da 1 bosishda ishga tushiriladigan **2020–2026 Exam Archive** kartochkalari (Reading, Listening, Grammar va Writing uchun) — mualliflik huquqini buzmasdan, real imtihon formati (`MCQ`, `TFNG`, `Gap Fill`, `Matching Headings`, `Choose TWO`) asosida Gemini 2.5 Flash orqali generatsiya qilinadi va Shared Test Bank’da saqlanadi.

### B. AI Writing Grader (`/writing`)
* **Imtihon turlari:**
  * `IELTS Academic Task 1` (150+ so‘z, 20 daqiqa)
  * `IELTS Academic / General Task 2` (250+ so‘z, 40 daqiqa)
  * `CEFR Multilevel Part 1 — Formal/Informal Letter` (150+ so‘z, 20 daqiqa)
  * `CEFR Multilevel Part 2 — Opinion / Discursive Essay` (250+ so‘z, 40 daqiqa)
* **2020–2026 Real Writing Prompts:** Har bir topshiriq turi uchun 2020–2026 yillardagi eng mashhur real imtihon mavzularidan tanlash yoki o‘z mavzusini kiritish.
* **Interfeys:** Jonli taymer, real-time so‘z sanagich (minimal so‘z chegarasi indikatori bilan), Dark/Light va 100% responsive dizayn.
* **AI Baholash (`gemini-2.5-flash` Structured JSON):**
  * 4 ta rasmiy mezon bo‘yicha aniq ball: **Task Response / Achievement**, **Coherence & Cohesion**, **Lexical Resource**, **Grammatical Range & Accuracy** + Umumiy Band (IELTS `4.0–9.0`) yoki CEFR daraja (`A2–C1`).
  * **Xatolarni tuzatish jadvali:** O‘quvchining aniq xato jumlasi → Tuzatilgan shakli → Nima uchun xato (inglizcha + o‘zbekcha).
  * **C1 / Band 8.0+ Namunaviy Qayta Yozilgan Versiya** (o‘quvchi o‘z inshosining mukammal shaklini ko‘rib o‘rganadi).
  * **Saqlash:** Barcha tekshirilgan insholar `writing_submissions` jadvalida saqlanadi.

### C. Advanced Analytics (Dashboard & Admin)
* **Haftalik o‘sish grafigi:** Oxirgi testlar bo‘yicha aniqlik (%) dinamikasi.
* **Ko‘nikmalar tahlili:** Reading, Listening, Grammar va Writing bo‘yicha alohida aniqlik va urinishlar soni.
* **Savol turi bo‘yicha zaiflik (`Question Type Accuracy`):** O‘quvchi aynan `MCQ`, `TFNG`, `Gap Fill`, `Matching` yoki `Choose TWO` dan qaysi birida sust ekanini ko‘rsatadi.
* **Imtihonga tayyorlik indeksi (Exam Readiness %):** Umumiy natijalar asosida aniq foiz va tavsiya.

### D. Keyingi Bosqichlar (v5.0 Qolgan Modullar)
* **2-qadam:** Teacher Dashboard (`/teacher` — guruhlar, taklif kodi, uy vazifalari).
* **3-qadam:** AI Speaking Simulator (`/speaking` — mikrofon + Gemini multimodal audio tahlil).
* **4-qadam:** Subscription (`Free` / `Pro`) + Payment (Admin Pro yoqish + Payme/Click webhook, `@franklin_toga` orqali aktivatsiya).

### E. TZ v5.1 — Mahsulot Sifati, O‘zbek Tili (UZ/EN) va Optimizatsiya
* **Ikki tilli interfeys (`UZ | EN`):** Standart O‘zbek tili (`UZ`) va 1 bosishda Ingliz tili (`EN`) almashtirgichi (`LanguageProvider`). Imtihon matnlari, savollar va Writing/Speaking topshiriqlari esa real imtihon kabi faqat ingliz tilida qoladi.
* **Ixcham guruhlangan Navbar:** `Dashboard`, `Mashqlar ▾` (*Writing, Speaking, Xatolarim, Lug‘atim*), `Reyting`, `Pro`, `Ustoz / Admin` + `UZ/EN` + `Dark/Light`.
* **100% Resilient Gemini Reading/Listening Parser:** Moslashuvchan Zod sxemasi + `gemini-3.5-flash-lite` avtomatik model fallback; 2020–2026 Archive aniq sarlavha (`pack.title`) bo‘yicha test generatsiya qiladi.
* **Batch Analytics (N+1 bartaraf etish):** `getUserAnalytics` barcha testlarni bitta SQL `IN (...)` so‘rovida oladi.
* **Smart Review Quick Save Word:** Matndan belgilangan notanish so‘zni 1 bosishda `/vocabulary` lug‘atiga saqlash.

### F. Rasmiy CEFR & IELTS Darajani Aniqlash Testi (v5.2 — `/placement`)
* **3 bosqichli 20 ta savollik diagnostika (12 daqiqa, 100% bepul — 0 AI kvota):**
  1. **Grammar & Vocabulary (10 savol):** A2 → B1 → B2 → C1 bosqichma-bosqich qiyinlashuvchi.
  2. **Mini Reading (5 savol):** B1–C1 akademik matn (`A-/A+` matn kattalashtirish bilan).
  3. **Mini Listening (5 savol):** Web Speech API audio pleyer (`0.85x / 1.0x / 1.15x` tezlik + zaxira transkript).
* **Koeffitsientli baholash va shaxsiy tavsiya:** Aniq `CEFR A2–C1` va `IELTS 4.0–8.0` darajasini aniqlaydi, bo‘limlar va darajalar kesimida foizlarni ko‘rsatadi, natijani foydalanuvchi profiliga (`users.target_goal`) saqlaydi va eng zaif bo‘lim bo‘yicha 1-klikda AI test boshlash imkonini beradi.
