import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";

interface MedicalDisclaimerProps {
  compact?: boolean;
}

export function MedicalDisclaimer({ compact = false }: MedicalDisclaimerProps) {
  if (compact) {
    return (
      <section
        role="note"
        aria-label="Important medical disclaimer"
        className="rounded-2xl border border-amber-200/90 border-l-4 border-l-amber-400 bg-[#fefce8] px-5 py-4 shadow-sm"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
          <span>Important Medical Disclaimer</span>
        </div>
        <div className="mt-2.5 flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100/80 text-amber-700">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="text-xs leading-relaxed text-slate-600">
            This AI Symptom Checker provides educational information using a Logistic
            Regression model trained on synthetic data. It is{" "}
            <span className="font-semibold underline">not a substitute</span> for
            professional medical advice, diagnosis, or treatment, and scores are not
            clinically validated probabilities. Always seek the advice of your physician
            or other qualified health provider for medical concerns.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Medical disclaimer"
      className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900">
            Educational & Informational Notice
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            HealthTrack AI is built strictly for educational demonstration. It does{" "}
            <span className="font-semibold text-slate-800">not</span> provide medical
            diagnoses, treatment plans, or clinically validated probabilities. Always
            consult a qualified healthcare professional regarding any health concerns, and
            seek emergency medical attention if you experience severe symptoms such as
            difficulty breathing, persistent chest pain, confusion, or high fever.
          </p>
        </div>
      </div>
    </section>
  );
}
