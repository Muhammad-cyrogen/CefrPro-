import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Headphones,
  Sparkles,
  CheckCircle2,
  Trophy,
  ShieldCheck,
  Highlighter,
  Clock,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { getSessionPayload, toPublicUser } from "@/lib/auth";
import { findUserById } from "@/lib/db";

export default async function LandingPage() {
  const session = await getSessionPayload();
  const user = session ? await findUserById(session.userId, session) : null;
  const publicUser = user && !user.is_banned ? toPublicUser(user) : null;

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar user={publicUser} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-navy-400/40 dark:border-navy-800">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-navy-400/50 dark:border-navy-800 bg-white/80 dark:bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-brand-blue dark:text-brand-teal">
                  <Sparkles className="h-3.5 w-3.5" />
                  Powered by Gemini 2.5 Flash • Free for Students
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight text-navy-950 dark:text-slate-50 sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                  Master{" "}
                  <span className="text-brand-blue dark:text-brand-teal">
                    CEFR & IELTS
                  </span>{" "}
                  with Real Exam Precision.
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-navy-600 dark:text-navy-400 sm:text-lg">
                  Practice Reading, Listening, and Grammar in an authentic
                  split-screen CD-IELTS workspace. Every mistake is backed by an
                  exact AI-verified quote highlighted inside the passage—with
                  instant Uzbek explanations.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={publicUser ? "/dashboard" : "/register"}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-6 py-3.5 text-sm font-bold text-white shadow-panel hover:bg-blue-700 transition-colors"
                  >
                    {publicUser ? "Open Dashboard" : "Start Practicing Free"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/leaderboard"
                    className="inline-flex items-center gap-2 rounded-xl border border-navy-400/60 dark:border-navy-800 bg-white dark:bg-navy-900 px-5 py-3.5 text-sm font-bold text-navy-950 dark:text-slate-100 hover:bg-navy-200/50 dark:hover:bg-navy-800 transition-colors"
                  >
                    <Trophy className="h-4 w-4 text-brand-amber" />
                    View Leaderboard
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-navy-600 dark:text-navy-400">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-emerald" />
                    No email verification friction
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-emerald" />
                    CEFR A2–C1 & IELTS Academic/General
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-emerald" />
                    Fair Weighted Rankings
                  </span>
                </div>
              </div>

              {/* Interactive Visual Mockup of Split-Screen + Evidence Highlight */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 shadow-panel overflow-hidden">
                  <div className="flex items-center justify-between border-b border-navy-400/40 dark:border-navy-800 bg-navy-200/40 dark:bg-navy-950/80 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-brand-blue/15 px-2 py-0.5 text-[11px] font-bold text-brand-blue dark:text-brand-teal">
                        CEFR B2 • Reading
                      </span>
                      <span className="text-xs font-semibold text-navy-600 dark:text-navy-400">
                        Smart Evidence Review
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums text-brand-emerald">
                      <Clock className="h-3.5 w-3.5" />
                      14:22
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-navy-400/30 dark:divide-navy-800">
                    <div className="p-4 space-y-2.5 text-xs leading-relaxed text-navy-950 dark:text-navy-200">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400">
                        Passage Excerpt
                      </p>
                      <p>
                        While cloud computing enabled breakthroughs in
                        translation and medical imaging,{" "}
                        <mark className="rounded bg-brand-highlight px-1 py-0.5 font-semibold text-navy-950">
                          it also introduced two stubborn limitations: network
                          latency and growing concern over personal privacy.
                        </mark>
                      </p>
                      <p className="text-navy-600 dark:text-navy-400">
                        In recent years, engineers have accelerated the shift
                        toward edge AI directly on personal devices...
                      </p>
                    </div>

                    <div className="p-4 space-y-3 bg-navy-200/20 dark:bg-navy-950/40">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-navy-950 dark:text-slate-100">
                          Question 1 • MCQ
                        </span>
                        <span className="rounded-full bg-brand-emerald/15 px-2 py-0.5 text-[10px] font-bold text-brand-emerald">
                          Verified Quote
                        </span>
                      </div>
                      <p className="text-xs font-medium text-navy-950 dark:text-slate-200">
                        What were the two main drawbacks of relying solely on
                        cloud-based AI?
                      </p>
                      <div className="rounded-lg border border-brand-emerald/40 bg-brand-emerald/10 p-2.5 text-[11px] font-semibold text-brand-emerald">
                        ✓ B. Network latency and rising worries about personal
                        privacy
                      </div>
                      <div className="rounded-lg border border-navy-400/40 dark:border-navy-800 bg-white dark:bg-navy-900 p-2.5 text-[11px] text-navy-600 dark:text-navy-400">
                        <span className="font-bold text-brand-teal">UZ:</span>{" "}
                        Matnda bulutli tizimning ikki cheklovi — tarmoq
                        kechikishi va maxfiylik xavotiri aniq keltirilgan.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-2xl font-extrabold text-navy-950 dark:text-slate-50 sm:text-3xl">
              Built for Serious Exam Results
            </h2>
            <p className="mt-2 text-sm text-navy-600 dark:text-navy-400 sm:text-base">
              Every feature is engineered to mirror real CEFR Multilevel and
              CD-IELTS testing while helping students learn faster from their
              mistakes.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: BookOpen,
                title: "CD-IELTS Split-Screen",
                desc: "Independent scrollable passage and questions, A-/A+ typography controls, flagging, and bottom question navigator.",
              },
              {
                icon: Highlighter,
                title: "AI Evidence Highlighting",
                desc: "Click any question in review to jump straight to the exact verbatim sentence proving the answer in yellow.",
              },
              {
                icon: Headphones,
                title: "Listening Real-Exam Mode",
                desc: "Interactive audio player with -10s/+10s controls or strict 1-play exam mode plus transcript review.",
              },
              {
                icon: ShieldCheck,
                title: "Weighted Leaderboard",
                desc: "Fair scoring multipliers (A2 1.0x up to C1/IELTS 3.0x) with anti-cheat server grading and admin quality control.",
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue/12 dark:bg-brand-teal/15 text-brand-blue dark:text-brand-teal">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-navy-950 dark:text-slate-100">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-600 dark:text-navy-400">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-navy-400/40 dark:border-navy-800 bg-white/70 dark:bg-navy-900/70 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-navy-600 dark:text-navy-400 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold">
            © {new Date().getFullYear()} CefrPro — Free AI CEFR & IELTS Platform
          </p>
          <p>Dark & Light Slate-Navy Edition • Deployed on Vercel</p>
        </div>
      </footer>
    </div>
  );
}
