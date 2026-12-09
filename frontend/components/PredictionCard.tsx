"use client";

import Link from "next/link";
import {
  BookmarkCheck,
  BookmarkPlus,
  Calendar,
  CheckCircle2,
  Cpu,
  ExternalLink,
  HeartPulse,
} from "lucide-react";
import { ConfidenceChart } from "@/components/ConfidenceChart";
import { formatSymptomLabel } from "@/lib/api";
import type { PredictionResponse } from "@/types/prediction";

interface PredictionCardProps {
  prediction: PredictionResponse;
  onSaveToHistory?: () => Promise<void>;
  saving?: boolean;
  showDetailsLink?: boolean;
}

export function PredictionCard({
  prediction,
  onSaveToHistory,
  saving = false,
  showDetailsLink = true,
}: PredictionCardProps) {
  const formattedTime = new Date(prediction.created_at).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const topCondition = prediction.predicted_conditions[0];

  return (
    <section
      aria-label="Prediction results"
      className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-md sm:p-7"
    >
      {/* Card Header */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <HeartPulse className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <span className="text-base font-bold text-slate-900">
              AI Symptom Analysis
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Top 3 Matches
            </span>
          </div>
          <h2 className="text-xl font-bold text-emerald-800">
            {topCondition ? topCondition.condition : "Analysis Summary"}
          </h2>
          <p className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formattedTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              {prediction.model_name} v{prediction.model_version}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {prediction.saved ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Saved{prediction.id ? ` (#${prediction.id})` : ""}
            </span>
          ) : (
            onSaveToHistory && (
              <button
                type="button"
                onClick={onSaveToHistory}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                {saving ? "Saving..." : "Save to History"}
              </button>
            )
          )}

          {showDetailsLink && prediction.id !== null && (
            <Link
              href={`/results?id=${prediction.id}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              View Full Report
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Selected Symptoms */}
      <div className="mt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Reported Symptoms ({prediction.symptoms.length})
        </h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {prediction.symptoms.map((symptom) => (
            <span
              key={symptom}
              className="rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-800"
            >
              {formatSymptomLabel(symptom)}
            </span>
          ))}
        </div>
      </div>

      {/* Condition Cards */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {prediction.predicted_conditions.map((item) => (
          <div
            key={item.condition}
            className={`rounded-xl border p-4 transition ${
              item.rank === 1
                ? "border-emerald-300 bg-emerald-50/40"
                : "border-slate-200 bg-slate-50/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-700">
                Rank #{item.rank}
              </span>
              <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold tabular-nums text-slate-800 shadow-sm ring-1 ring-slate-200">
                {item.confidence_percentage.toFixed(1)}%
              </span>
            </div>
            <p className="mt-2 text-sm font-bold text-slate-900">{item.condition}</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Score: {item.confidence_score.toFixed(4)}
            </p>
          </div>
        ))}
      </div>

      {/* Visual Confidence Indicator */}
      <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
        <ConfidenceChart conditions={prediction.predicted_conditions} />
      </div>

      {/* Non-clinical Disclaimer */}
      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        {prediction.disclaimer}
      </p>
    </section>
  );
}
