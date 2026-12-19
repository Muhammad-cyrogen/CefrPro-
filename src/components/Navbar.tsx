"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  GraduationCap,
  LayoutDashboard,
  Trophy,
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  RotateCcw,
  BookMarked,
  PenTool,
  Mic,
  Crown,
  ChevronDown,
  Sparkles,
  Compass,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useLanguage } from "./LanguageProvider";
import type { PublicUser } from "@/types";

interface NavbarProps {
  user?: PublicUser | null;
}

export function Navbar({ user }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMobileOpen(false);
    router.push("/login");
    router.refresh();
  }

  const practiceLinks = [
    { href: "/placement", label: t("nav.placement"), icon: Compass },
    { href: "/writing", label: t("nav.writing"), icon: PenTool },
    { href: "/speaking", label: t("nav.speaking"), icon: Mic },
    { href: "/mistakes", label: t("nav.mistakes"), icon: RotateCcw },
    { href: "/vocabulary", label: t("nav.vocabulary"), icon: BookMarked },
  ];

  const isPracticeActive = practiceLinks.some((p) => pathname === p.href);

  const primaryLinks = user
    ? [
        { href: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
        { href: "/leaderboard", label: t("nav.leaderboard"), icon: Trophy },
        { href: "/pricing", label: t("nav.pro"), icon: Crown },
        ...(user.role === "teacher" || user.role === "admin"
          ? [{ href: "/teacher", label: t("nav.teacher"), icon: GraduationCap }]
          : []),
        ...(user.role === "admin"
          ? [{ href: "/admin", label: t("nav.admin"), icon: ShieldCheck }]
          : []),
      ]
    : [
        { href: "/placement", label: t("nav.placement"), icon: Compass },
        { href: "/leaderboard", label: t("nav.leaderboard"), icon: Trophy },
        { href: "/pricing", label: t("nav.pricing"), icon: Crown },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-navy-400/40 dark:border-navy-800 bg-white/90 dark:bg-navy-900/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href={user ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue text-white shadow-sm transition-transform group-hover:scale-105">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-navy-950 dark:text-slate-50">
              Cefr<span className="text-brand-blue dark:text-brand-teal">Pro</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-navy-600 dark:text-navy-400">
              AI Exam Lab
            </span>
          </div>
        </Link>

        {/* Compact Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {user && (
            <>
              <Link
                href="/dashboard"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  pathname === "/dashboard"
                    ? "bg-brand-blue text-white"
                    : "text-navy-600 dark:text-navy-400 hover:bg-navy-200/70 dark:hover:bg-navy-800 hover:text-navy-950 dark:hover:text-slate-100"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                {t("nav.dashboard")}
              </Link>

              {/* Practice Dropdown (Writing, Speaking, Mistakes, Vocabulary) */}
              <div
                className="relative"
                onMouseLeave={() => setPracticeOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setPracticeOpen((v) => !v)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    isPracticeActive
                      ? "bg-brand-teal text-white"
                      : "text-navy-600 dark:text-navy-400 hover:bg-navy-200/70 dark:hover:bg-navy-800 hover:text-navy-950 dark:hover:text-slate-100"
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  {t("nav.practice")}
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {practiceOpen && (
                  <div className="absolute left-0 top-full pt-1.5 w-48 z-50">
                    <div className="rounded-xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-1.5 shadow-panel space-y-0.5">
                      {practiceLinks.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setPracticeOpen(false)}
                            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                              active
                                ? "bg-brand-blue text-white"
                                : "text-navy-950 dark:text-navy-200 hover:bg-navy-200/60 dark:hover:bg-navy-800"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {primaryLinks
            .filter((item) => item.href !== "/dashboard")
            .map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-brand-blue text-white"
                      : "text-navy-600 dark:text-navy-400 hover:bg-navy-200/70 dark:hover:bg-navy-800 hover:text-navy-950 dark:hover:text-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
        </nav>

        {/* Right Controls: UZ/EN + Theme + Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch interface language"
            className="flex h-9 items-center justify-center rounded-lg border border-navy-400/50 dark:border-navy-800 bg-navy-200/50 dark:bg-navy-950 px-2.5 text-xs font-extrabold tracking-wider text-navy-950 dark:text-navy-200 hover:border-brand-teal transition-colors"
            title={lang === "uz" ? "Switch to English" : "O‘zbek tiliga o‘tish"}
          >
            {lang === "uz" ? "UZ" : "EN"}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Dark or Light theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-400/50 dark:border-navy-800 bg-navy-200/50 dark:bg-navy-950 text-navy-950 dark:text-navy-200 hover:bg-navy-200 dark:hover:bg-navy-800 transition-colors"
            title={
              theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-brand-amber" />
            ) : (
              <Moon className="h-4 w-4 text-navy-900" />
            )}
          </button>

          {user ? (
            <div className="hidden md:flex items-center gap-2 pl-1">
              <div className="text-right leading-tight max-w-[120px]">
                <p className="truncate text-xs font-bold text-navy-950 dark:text-slate-100">
                  {user.first_name}
                </p>
                <p className="truncate text-[11px] text-navy-600 dark:text-navy-400">
                  @{user.username}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-lg border border-navy-400/50 dark:border-navy-800 px-2.5 py-2 text-xs font-semibold text-navy-950 dark:text-navy-200 hover:border-brand-rose hover:text-brand-rose transition-colors"
                title={t("nav.signOut")}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{t("nav.signOut")}</span>
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-950 dark:text-navy-200 hover:bg-navy-200/70 dark:hover:bg-navy-800 transition-colors"
              >
                {t("nav.signIn")}
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                {t("nav.getStarted")}
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-navy-400/50 dark:border-navy-800 text-navy-950 dark:text-slate-100"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-navy-400/40 dark:border-navy-800 bg-white dark:bg-navy-900 px-4 py-3 space-y-1.5">
          {[...primaryLinks, ...(user ? practiceLinks : [])].map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold ${
                  active
                    ? "bg-brand-blue text-white"
                    : "text-navy-950 dark:text-navy-200 hover:bg-navy-200/60 dark:hover:bg-navy-800"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          {user ? (
            <div className="pt-2 border-t border-navy-400/30 dark:border-navy-800 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-navy-950 dark:text-slate-100">
                  {user.first_name} {user.last_name}
                </p>
                <p className="text-xs text-navy-600 dark:text-navy-400">
                  @{user.username} • {user.role}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg bg-brand-rose/15 px-3 py-2 text-xs font-semibold text-brand-rose"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t("nav.signOut")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-navy-400/30 dark:border-navy-800">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-navy-400/50 dark:border-navy-800 py-2.5 text-center text-sm font-semibold text-navy-950 dark:text-slate-100"
              >
                {t("nav.signIn")}
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-brand-blue py-2.5 text-center text-sm font-semibold text-white"
              >
                {t("nav.getStarted")}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
