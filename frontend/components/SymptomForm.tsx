"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { extractSymptomsFromText } from "@/lib/symptomMatcher";
import type { SymptomItem } from "@/types/prediction";

interface SymptomFormProps {
  symptoms: SymptomItem[];
  loadingSymptoms: boolean;
  selectedSymptoms: string[];
  onChangeSelected: (next: string[]) => void;
  saveToHistory: boolean;
  onChangeSaveToHistory: (next: boolean) => void;
  onSubmit: (overrideSymptoms?: string[]) => Promise<void>;
  submitting: boolean;
  errorMessage: string | null;
}

export function SymptomForm({
  symptoms,
  loadingSymptoms,
  selectedSymptoms,
  onChangeSelected,
  saveToHistory,
  onChangeSaveToHistory,
  onSubmit,
  submitting,
  errorMessage,
}: SymptomFormProps) {
  const [descriptionText, setDescriptionText] = useState("");
  const [showSelector, setShowSelector] = useState(false);

  const filteredSymptoms = useMemo(() => {
    const term = descriptionText.trim().toLowerCase();
    if (!term) return symptoms;
    const directMatches = symptoms.filter(
      (item) =>
        item.display_name.toLowerCase().includes(term) ||
        item.name.toLowerCase().includes(term) ||
        (item.description ?? "").toLowerCase().includes(term)
    );
    return directMatches.length > 0 ? directMatches : symptoms;
  }, [symptoms, descriptionText]);

  const symptomMap = useMemo(() => {
    const map = new Map<string, SymptomItem>();
    for (const item of symptoms) {
      map.set(item.name, item);
    }
    return map;
  }, [symptoms]);

  const toggleSymptom = (name: string) => {
    if (selectedSymptoms.includes(name)) {
      onChangeSelected(selectedSymptoms.filter((item) => item !== name));
    } else {
      onChangeSelected([...selectedSymptoms, name]);
    }
  };

  const handleInputChange = (value: string) => {
    setDescriptionText(value);
    const detected = extractSymptomsFromText(value, symptoms);
    if (detected.length > 0) {
      const merged = Array.from(new Set([...selectedSymptoms, ...detected]));
      onChangeSelected(merged);
    }
  };

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const detected = extractSymptomsFromText(descriptionText, symptoms);
    const combined = Array.from(new Set([...selectedSymptoms, ...detected]));
    if (combined.length !== selectedSymptoms.length) {
      onChangeSelected(combined);
    }
    await onSubmit(combined);
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_10px_35px_-10px_rgba(15,23,42,0.08)] sm:p-6"
    >
      {/* Top Pill Search + Analyze Row matching reference */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="symptom-search-input" className="sr-only">
            Describe or search your symptoms
          </label>
          <input
            id="symptom-search-input"
            type="text"
            value={descriptionText}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Describe your symptoms (e.g., headache, fever, dizzy)..."
            className="w-full rounded-full border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 shadow-inner placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Analyzing...
            </>
          ) : (
            <>
              <span>Analyze Symptoms</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {/* Helper line + selector toggle */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          Provide specific symptoms or select multiple below for an AI assessment.
        </span>

        <button
          type="button"
          onClick={() => setShowSelector((prev) => !prev)}
          aria-expanded={showSelector}
          className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800"
        >
          <span>{showSelector ? "Hide symptom list" : `Browse all ${symptoms.length} symptoms`}</span>
          {showSelector ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Selected Symptom Chips */}
      {selectedSymptoms.length > 0 && (
        <div
          aria-label="Selected symptoms"
          className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3"
        >
          {selectedSymptoms.map((name) => {
            const label = symptomMap.get(name)?.display_name ?? name.replace(/_/g, " ");
            return (
              <span
                key={name}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-xs font-medium text-white shadow-sm"
              >
                {label}
                <button
                  type="button"
                  onClick={() => toggleSymptom(name)}
                  aria-label={`Remove ${label}`}
                  className="rounded-full p-0.5 hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-white"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            );
          })}
          <button
            type="button"
            onClick={() => {
              onChangeSelected([]);
              setDescriptionText("");
            }}
            className="ml-auto text-xs font-semibold text-emerald-800 hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Searchable Multi-Symptom Grid */}
      {showSelector && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          {loadingSymptoms ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-8 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" aria-hidden="true" />
              Loading symptom catalog...
            </div>
          ) : (
            <div
              role="group"
              aria-label="Available symptoms"
              className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredSymptoms.map((symptom) => {
                const selected = selectedSymptoms.includes(symptom.name);
                return (
                  <button
                    key={symptom.name}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => toggleSymptom(symptom.name)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                      selected
                        ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-950"
                        : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40"
                    }`}
                  >
                    <span className="truncate">{symptom.display_name}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        selected
                          ? "border-emerald-700 bg-emerald-700 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Save History Toggle */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={saveToHistory}
            onChange={(e) => onChangeSaveToHistory(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
          />
          <span>Save assessment to MySQL history</span>
        </label>
        <span className="text-[11px] text-slate-400">
          {selectedSymptoms.length} selected
        </span>
      </div>

      {/* Validation / API Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}
    </form>
  );
}
