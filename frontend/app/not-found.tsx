import Link from "next/link";
import { Compass, HeartPulse, History, Info } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <Compass className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Page Not Found (404)</h1>
      <p className="mt-2 text-sm text-slate-600">
        The requested URL does not match a HealthTrack AI page. Use one of the main
        sections below to continue.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <HeartPulse className="h-4 w-4" aria-hidden="true" />
          Symptom Checker
        </Link>
        <Link
          href="/history"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <History className="h-4 w-4" aria-hidden="true" />
          Prediction History
        </Link>
        <Link
          href="/about"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Info className="h-4 w-4" aria-hidden="true" />
          About & Disclaimer
        </Link>
      </div>
    </div>
  );
}
