"""Deterministic synthetic dataset generator for HealthTrack AI.

Creates an educational, non-clinical mock dataset mapping binary symptom vectors
to 10 common health conditions with realistic symptom overlap and noise.
"""

from pathlib import Path
from typing import Dict, List

import numpy as np
import pandas as pd

from app.ml.symptom_catalog import SYMPTOM_NAMES

# Probability weights for each symptom given a condition.
# Unlisted symptoms receive a low background noise probability.
CONDITION_PROFILES: Dict[str, Dict[str, float]] = {
    "Common Cold": {
        "runny_nose": 0.90,
        "sneezing": 0.85,
        "sore_throat": 0.80,
        "cough": 0.70,
        "fatigue": 0.45,
        "headache": 0.35,
        "fever": 0.15,
    },
    "Seasonal Influenza (Flu)": {
        "fever": 0.92,
        "body_aches": 0.88,
        "chills": 0.82,
        "fatigue": 0.85,
        "cough": 0.75,
        "headache": 0.72,
        "sweating": 0.60,
        "sore_throat": 0.45,
        "joint_pain": 0.50,
    },
    "Allergic Rhinitis": {
        "sneezing": 0.92,
        "itchy_eyes": 0.90,
        "watery_eyes": 0.88,
        "runny_nose": 0.85,
        "itching": 0.40,
        "headache": 0.25,
    },
    "Acute Sinusitis": {
        "sinus_pressure": 0.94,
        "headache": 0.86,
        "runny_nose": 0.80,
        "cough": 0.50,
        "fatigue": 0.55,
        "fever": 0.35,
        "sore_throat": 0.30,
    },
    "Viral Gastroenteritis": {
        "nausea": 0.90,
        "vomiting": 0.84,
        "diarrhea": 0.92,
        "abdominal_pain": 0.86,
        "loss_of_appetite": 0.78,
        "dehydration": 0.65,
        "fever": 0.40,
        "fatigue": 0.60,
    },
    "Migraine": {
        "headache": 0.96,
        "sensitivity_to_light": 0.90,
        "nausea": 0.72,
        "dizziness": 0.62,
        "fatigue": 0.55,
    },
    "Acid Reflux (GERD)": {
        "heartburn": 0.95,
        "bloating": 0.80,
        "chest_discomfort": 0.65,
        "nausea": 0.50,
        "sore_throat": 0.45,
        "abdominal_pain": 0.40,
    },
    "Acute Bronchitis": {
        "cough": 0.95,
        "shortness_of_breath": 0.82,
        "chest_discomfort": 0.78,
        "fatigue": 0.70,
        "fever": 0.45,
        "body_aches": 0.40,
        "wheezing": 0.0,  # Ignored if not in canonical symptom catalog
    },
    "Contact Dermatitis": {
        "skin_rash": 0.95,
        "itching": 0.94,
        "itchy_eyes": 0.30,
        "sweating": 0.15,
    },
    "Dehydration / Heat Exhaustion": {
        "dehydration": 0.95,
        "dizziness": 0.85,
        "fatigue": 0.80,
        "headache": 0.72,
        "sweating": 0.75,
        "nausea": 0.55,
    },
}


def generate_synthetic_dataset(
    output_path: Path | None = None,
    samples_per_condition: int = 120,
    noise_rate: float = 0.03,
    seed: int = 42,
) -> pd.DataFrame:
    """Generate a reproducible binary-feature synthetic symptom dataset DataFrame."""
    rng = np.random.default_rng(seed)
    rows: List[Dict[str, object]] = []

    for condition, profile in CONDITION_PROFILES.items():
        generated = 0
        while generated < samples_per_condition:
            row: Dict[str, object] = {}
            active_count = 0
            for symptom in SYMPTOM_NAMES:
                prob = profile.get(symptom, noise_rate)
                value = int(rng.random() < prob)
                row[symptom] = value
                active_count += value

            # Ensure every synthetic record has at least two active symptoms.
            if active_count < 2:
                continue

            row["condition"] = condition
            rows.append(row)
            generated += 1

    df = pd.DataFrame(rows, columns=[*SYMPTOM_NAMES, "condition"])
    df = df.sample(frac=1.0, random_state=seed).reset_index(drop=True)

    if output_path is not None:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(output_path, index=False)
    return df


if __name__ == "__main__":
    dataframe = generate_synthetic_dataset()
    print(f"Generated synthetic dataset in memory with shape {dataframe.shape}")
