import type { SymptomItem } from "@/types/prediction";

const SYMPTOM_SYNONYMS: Record<string, string[]> = {
  fever: ["fever", "temperature", "feverish", "high temp"],
  cough: ["cough", "coughing"],
  sore_throat: ["sore throat", "throat pain", "scratchy throat"],
  runny_nose: ["runny nose", "stuffy nose", "nasal congestion", "congestion"],
  sneezing: ["sneezing", "sneeze"],
  body_aches: ["body aches", "body ache", "muscle ache", "muscle aches", "sore muscles"],
  fatigue: ["fatigue", "tired", "tiredness", "exhausted", "low energy", "weakness"],
  headache: ["headache", "head hurts", "migraine", "head pain"],
  shortness_of_breath: ["shortness of breath", "short of breath", "hard to breathe", "breathless"],
  chest_discomfort: ["chest discomfort", "chest tightness", "chest pressure"],
  nausea: ["nausea", "nauseous", "queasy", "sick to stomach"],
  vomiting: ["vomiting", "vomit", "throwing up", "puking"],
  diarrhea: ["diarrhea", "loose stools", "watery stool"],
  abdominal_pain: ["abdominal pain", "stomach pain", "stomach ache", "belly pain", "cramps"],
  loss_of_appetite: ["loss of appetite", "no appetite", "not hungry"],
  chills: ["chills", "shivering", "feeling cold"],
  sweating: ["sweating", "sweaty", "perspiring", "night sweats"],
  dizziness: ["dizzy", "dizziness", "lightheaded", "vertigo", "unsteady"],
  itchy_eyes: ["itchy eyes", "eye itching", "eyes itch"],
  watery_eyes: ["watery eyes", "teary eyes", "eyes watering"],
  skin_rash: ["skin rash", "rash", "red bumps", "hives"],
  itching: ["itching", "itchy", "itch"],
  joint_pain: ["joint pain", "joints ache", "stiff joints"],
  sinus_pressure: ["sinus pressure", "sinus pain", "sinuses"],
  heartburn: ["heartburn", "acid reflux", "burning chest"],
  bloating: ["bloating", "bloated", "gassy"],
  sensitivity_to_light: ["sensitivity to light", "light sensitive", "bright light hurts"],
  dehydration: ["dehydration", "dehydrated", "dry mouth", "very thirsty"],
};

/**
 * Match free-form text (e.g. "I feel dizzy with headache") against known backend symptoms.
 */
export function extractSymptomsFromText(
  text: string,
  catalog: SymptomItem[]
): string[] {
  const normalized = text.trim().toLowerCase().replace(/[_-]/g, " ");
  if (!normalized) return [];

  const availableNames = new Set(catalog.map((s) => s.name));
  const matched = new Set<string>();

  for (const [symptomKey, phrases] of Object.entries(SYMPTOM_SYNONYMS)) {
    if (!availableNames.has(symptomKey)) continue;
    for (const phrase of phrases) {
      if (normalized.includes(phrase)) {
        matched.add(symptomKey);
        break;
      }
    }
  }

  for (const item of catalog) {
    const label = item.display_name.toLowerCase();
    if (normalized.includes(label) || normalized.includes(item.name.toLowerCase())) {
      matched.add(item.name);
    }
  }

  return Array.from(matched);
}
