"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  LogIn,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useLanguage } from "@/components/LanguageProvider";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      router.push(data.user?.role === "admin" ? "/admin" : "/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  function fillDemo(role: "student" | "admin") {
    if (role === "admin") {
      setUsername("admin");
      setPassword("Admin123!");
    } else {
      setUsername("student");
      setPassword("Student123!");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-7 sm:p-8 shadow-panel">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-blue text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-navy-950 dark:text-slate-50">
              {t("login.title")}
            </h1>
            <p className="mt-1 text-sm text-navy-600 dark:text-navy-400">
              {t("login.sub")}
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-brand-rose/40 bg-brand-rose/10 p-3.5 text-sm text-brand-rose">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1.5"
              >
                {t("login.username")}
              </label>
              <input
                id="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. sardor_b2"
                className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-4 py-3 text-sm text-navy-950 dark:text-slate-100 placeholder:text-navy-600/70 dark:placeholder:text-navy-600 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400"
                >
                  {t("login.password")}
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-brand-blue dark:text-brand-teal hover:underline"
                >
                  {t("login.forgot")}
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-4 py-3 pr-11 text-sm text-navy-950 dark:text-slate-100 placeholder:text-navy-600/70 dark:placeholder:text-navy-600 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-600 dark:text-navy-400 hover:text-navy-950 dark:hover:text-slate-100"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue py-3.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {loading ? t("login.signingIn") : t("login.submit")}
            </button>
          </form>

          {/* Quick Demo Fill */}
          <div className="mt-6 rounded-xl border border-navy-400/40 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950/60 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-2">
              <Sparkles className="h-3.5 w-3.5 text-brand-teal" />
              Quick Demo Credentials
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="rounded-lg border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 py-2 text-xs font-semibold text-navy-950 dark:text-navy-200 hover:border-brand-blue transition-colors"
              >
                Student Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo("admin")}
                className="rounded-lg border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 py-2 text-xs font-semibold text-navy-950 dark:text-navy-200 hover:border-brand-teal transition-colors"
              >
                Admin Demo
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-navy-600 dark:text-navy-400">
            {t("login.newUser")}{" "}
            <Link
              href="/register"
              className="font-bold text-brand-blue dark:text-brand-teal hover:underline"
            >
              {t("login.createAccount")}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
