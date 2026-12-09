"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Quote } from "lucide-react";
import { MedicalDisclaimer } from "@/components/MedicalDisclaimer";
import { PredictionCard } from "@/components/PredictionCard";
import { SymptomForm } from "@/components/SymptomForm";
import {
  ApiClientError,
  createPrediction,
  getSymptoms,
  LATEST_PREDICTION_STORAGE_KEY,
} from "@/lib/api";
import type { PredictionResponse, SymptomItem } from "@/types/prediction";

export default function HomePage() {
  const [symptoms, setSymptoms] = useState<SymptomItem[]>([]);
  const [loadingSymptoms, setLoadingSymptoms] = useState<boolean>(true);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [saveToHistory, setSaveToHistory] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [savingResult, setSavingResult] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      setLoadingSymptoms(true);
      try {
        const symptomResp = await getSymptoms();
        if (active) {
          setSymptoms(symptomResp.symptoms);
        }
      } catch {
        if (active) {
          setErrorMessage("Unable to predict conditions at this time");
        }
      } finally {
        if (active) setLoadingSymptoms(false);
      }
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const handleAnalyze = async (overrideSymptoms?: string[]) => {
    setErrorMessage(null);
    const symptomsToSubmit = overrideSymptoms ?? selectedSymptoms;

    if (symptomsToSubmit.length === 0) {
      setErrorMessage("Please enter at least one symptom");
      return;
    }

    setSubmitting(true);
    try {
      const result = await createPrediction({
        symptoms: symptomsToSubmit,
        save: saveToHistory,
      });

      if (!result.predicted_conditions || result.predicted_conditions.length === 0) {
        setErrorMessage("Unable to predict conditions at this time");
        setPrediction(null);
        return;
      }

      setPrediction(result);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          LATEST_PREDICTION_STORAGE_KEY,
          JSON.stringify(result)
        );
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Unable to predict conditions at this time");
      }
      setPrediction(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSavePreviewResult = async () => {
    if (!prediction || prediction.saved) return;
    setSavingResult(true);
    setErrorMessage(null);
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
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Unable to predict conditions at this time");
      }
    } finally {
      setSavingResult(false);
    }
  };

  return (
    <div className="space-y-8 pt-4 sm:pt-8">
      {/* Centered Hero with Subtle Heartbeat Watermark */}
      <section className="relative mx-auto max-w-2xl py-2 text-center">
        {/* Subtle ECG pulse background watermark */}
        <svg
          viewBox="0 0 400 180"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-52 w-80 -translate-x-1/2 -translate-y-1/2 text-emerald-700 opacity-[0.06]"
        >
          <path
            d="M10 95 H110 L145 25 L195 160 L240 60 L270 95 H390"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
          AI-Powered Health Intelligence
        </span>

        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Understand Your
          <span className="mt-1 block font-serif italic font-semibold text-emerald-700">
            Symptoms
          </span>
        </h1>

        <div className="mt-5 space-y-1 text-slate-500">
          <Quote className="mx-auto h-4 w-4 text-emerald-200" aria-hidden="true" />
          <p className="text-sm italic">&ldquo;A healthy outside starts from the inside.&rdquo;</p>
          <p className="text-xs font-medium text-slate-400">&mdash; Robert Urich</p>
        </div>
      </section>

      {/* Central Floating Symptom Input Card */}
      <SymptomForm
        symptoms={symptoms}
        loadingSymptoms={loadingSymptoms}
        selectedSymptoms={selectedSymptoms}
        onChangeSelected={(next) => {
          setSelectedSymptoms(next);
          if (next.length > 0 && errorMessage === "Please enter at least one symptom") {
            setErrorMessage(null);
          }
        }}
        saveToHistory={saveToHistory}
        onChangeSaveToHistory={setSaveToHistory}
        onSubmit={handleAnalyze}
        submitting={submitting}
        errorMessage={errorMessage}
      />

      {/* Prediction Results Card */}
      {prediction && (
        <div className="mx-auto w-full max-w-2xl space-y-3">
          <PredictionCard
            prediction={prediction}
            onSaveToHistory={handleSavePreviewResult}
            saving={savingResult}
            showDetailsLink
          />
          <div className="flex justify-end">
            <Link
              href={
                prediction.id !== null ? `/results?id=${prediction.id}` : "/results"
              }
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Open dedicated Results view
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* Important Medical Disclaimer Banner */}
      <div className="mx-auto w-full max-w-2xl pt-2">
        <MedicalDisclaimer compact />
      </div>
    </div>
  );
}
