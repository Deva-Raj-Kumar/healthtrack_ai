"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, History, Loader2 } from "lucide-react";
import { MedicalDisclaimer } from "@/components/MedicalDisclaimer";
import { PredictionCard } from "@/components/PredictionCard";
import {
  ApiClientError,
  createPrediction,
  getPredictionById,
  LATEST_PREDICTION_STORAGE_KEY,
} from "@/lib/api";
import type { PredictionResponse } from "@/types/prediction";

interface ResultsViewProps {
  explicitId?: string;
}

function ResultsContent({ explicitId }: ResultsViewProps) {
  const searchParams = useSearchParams();
  const idParam = explicitId ?? searchParams.get("id");

  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadResult() {
      setLoading(true);
      setError(null);

      try {
        if (idParam) {
          const numericId = Number(idParam);
          if (!Number.isInteger(numericId) || numericId <= 0) {
            setError("Unable to predict conditions at this time");
            return;
          }
          const data = await getPredictionById(numericId);
          if (active) setPrediction(data);
          return;
        }

        if (typeof window !== "undefined") {
          const cached = window.sessionStorage.getItem(LATEST_PREDICTION_STORAGE_KEY);
          if (cached) {
            const parsed = JSON.parse(cached) as PredictionResponse;
            if (active) setPrediction(parsed);
          }
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError) {
          setError(err.message);
        } else {
          setError("Unable to predict conditions at this time");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadResult();
    return () => {
      active = false;
    };
  }, [idParam]);

  const handleSave = async () => {
    if (!prediction || prediction.saved) return;
    setSaving(true);
    try {
      const savedRecord = await createPrediction({
        symptoms: prediction.symptoms,
        save: true,
      });
      setPrediction(savedRecord);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          LATEST_PREDICTION_STORAGE_KEY,
          JSON.stringify(savedRecord)
        );
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to predict conditions at this time"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prediction Results</h1>
          <p className="text-sm text-slate-600">
            Detailed view of predicted conditions, confidence scores, and reported symptoms.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            New Check
          </Link>
          <Link
            href="/history"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <History className="h-4 w-4" aria-hidden="true" />
            History
          </Link>
        </div>
      </div>

      <MedicalDisclaimer compact />

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-100 bg-white py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" aria-hidden="true" />
          Loading prediction result...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : prediction ? (
        <PredictionCard
          prediction={prediction}
          onSaveToHistory={handleSave}
          saving={saving}
          showDetailsLink={false}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-10 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            No Prediction Selected
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Run a symptom analysis on the home page or choose a previous analysis from
            your saved history.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Go to Symptom Checker
            </Link>
            <Link
              href="/history"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Browse History
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function ResultsView({ explicitId }: ResultsViewProps) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-100 bg-white py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" aria-hidden="true" />
          Loading results...
        </div>
      }
    >
      <ResultsContent explicitId={explicitId} />
    </Suspense>
  );
}
