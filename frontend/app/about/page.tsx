import { BookOpen, BrainCircuit, Database, ShieldAlert } from "lucide-react";
import { MedicalDisclaimer } from "@/components/MedicalDisclaimer";

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          About HealthTrack AI & Medical Disclaimer
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          HealthTrack AI is an educational full-stack machine learning prototype designed
          to help users explore possible health conditions associated with selected
          symptoms before speaking with a licensed clinician.
        </p>
      </section>

      <MedicalDisclaimer />

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <BrainCircuit className="h-6 w-6 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Machine Learning Approach
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Symptoms are encoded as a 28-dimensional binary feature vector (1 = present,
            0 = absent) and classified using a Scikit-learn Logistic Regression model
            returning the top three ranked conditions.
          </p>
        </article>

        <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <BookOpen className="h-6 w-6 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Synthetic Dataset Disclosure
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            The model is trained on a synthetic, deterministic educational dataset
            covering 10 common conditions. Confidence scores are relative model outputs
            and are not clinically calibrated probabilities.
          </p>
        </article>

        <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <Database className="h-6 w-6 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Persistent History
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Submitted symptom lists and ranked predictions are stored in a MySQL 8
            database via SQLAlchemy and FastAPI so users can review past checks.
          </p>
        </article>
      </div>

      <section className="rounded-2xl border border-red-200 bg-red-50/70 p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-red-900">
              When to Seek Immediate Medical Care
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-red-800">
              Do not rely on this application for urgent or severe symptoms. Contact local
              emergency services or visit an urgent care clinic immediately if you
              experience severe shortness of breath, chest pain or pressure, sudden
              dizziness or fainting, severe dehydration, or rapidly worsening symptoms.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
