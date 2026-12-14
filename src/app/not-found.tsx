import Link from "next/link";
import { GraduationCap, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-navy-200 dark:bg-navy-950 px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-blue text-white">
        <GraduationCap className="h-7 w-7" />
      </div>
      <h1 className="text-4xl font-extrabold tabular-nums text-navy-950 dark:text-slate-50">
        404
      </h1>
      <p className="mt-2 max-w-md text-sm text-navy-600 dark:text-navy-400">
        The exam or page you are looking for does not exist or has been removed.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Dashboard
      </Link>
    </div>
  );
}
