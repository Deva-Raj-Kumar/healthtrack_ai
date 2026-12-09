"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  ClipboardList,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { MedicalDisclaimer } from "@/components/MedicalDisclaimer";
import { ApiClientError, formatSymptomLabel, getPredictionHistory } from "@/lib/api";
import type { PredictionResponse } from "@/types/prediction";

export default function HistoryPage() {
  const [items, setItems] = useState<PredictionResponse[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getPredictionHistory(50, 0);
      setItems(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to load prediction history at this time."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prediction History</h1>
          <p className="text-sm text-slate-600">
            Previously saved symptom checks stored in MySQL ({total} total records).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadHistory}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            New Symptom Check
          </Link>
        </div>
      </div>

      <MedicalDisclaimer compact />

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-100 bg-white py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" aria-hidden="true" />
          Loading saved predictions...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-12 text-center">
          <ClipboardList className="mx-auto h-9 w-9 text-emerald-500" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            No Saved Predictions Yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Analyze your symptoms on the Symptom Checker page with saving enabled to
            build your prediction history.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Start Symptom Check
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((record) => {
            const topCondition = record.predicted_conditions[0];
            const timestamp = new Date(record.created_at).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            });

            return (
              <article
                key={record.id ?? record.created_at}
                className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:border-emerald-200"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        Record #{record.id}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {timestamp}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900">
                      {topCondition ? topCondition.condition : "Condition Analysis"}
                      {topCondition && (
                        <span className="ml-2 text-sm font-semibold text-emerald-700">
                          ({topCondition.confidence_percentage.toFixed(1)}% score)
                        </span>
                      )}
                    </h2>

                    <div className="flex flex-wrap gap-1.5">
                      {record.symptoms.map((symptom) => (
                        <span
                          key={symptom}
                          className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                        >
                          {formatSymptomLabel(symptom)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <div className="text-xs text-slate-500">
                      Top 3:{" "}
                      {record.predicted_conditions
                        .map((c) => c.condition)
                        .join(" • ")}
                    </div>
                    {record.id !== null && (
                      <Link
                        href={`/results?id=${record.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        View Full Result
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
