"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  KeyRound,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

export default function ForgotPasswordPage() {
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          code,
          new_password: newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not reset password.");
        setLoading(false);
        return;
      }
      setSuccess(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-200 dark:bg-navy-950">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-navy-400/50 dark:border-navy-800 bg-white dark:bg-navy-900 p-7 sm:p-8 shadow-panel space-y-5">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-teal/15 text-brand-teal">
              <KeyRound className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-navy-950 dark:text-slate-50">
              Reset Your Password
            </h1>
            <p className="text-xs leading-relaxed text-navy-600 dark:text-navy-400">
              Send <code className="font-bold">/reset your_username</code> to
              the CefrPro Telegram bot to receive a 6-digit recovery code.
            </p>
          </div>

          {success ? (
            <div className="rounded-xl border border-brand-emerald/40 bg-brand-emerald/10 p-5 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-9 w-9 text-brand-emerald" />
              <p className="text-sm font-bold text-brand-emerald">
                Password updated successfully!
              </p>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-5 py-2.5 text-xs font-bold text-white"
              >
                Sign In with New Password
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-brand-rose/40 bg-brand-rose/10 p-3 text-xs font-semibold text-brand-rose">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your_username"
                  className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1.5">
                  <Send className="h-3 w-3 text-brand-teal" />
                  6-Digit Telegram Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-4 py-2.5 text-sm font-bold tracking-widest tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 dark:text-navy-400 mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-navy-400/60 dark:border-navy-800 bg-navy-200/30 dark:bg-navy-950 px-4 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Password
              </button>
            </form>
          )}

          <div className="text-center pt-1">
            <Link
              href="/login"
              className="inline-flex items-center gap-1 text-xs font-bold text-navy-600 dark:text-navy-400 hover:text-brand-blue"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
