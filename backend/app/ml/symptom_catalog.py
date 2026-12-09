"""Canonical symptom definitions used across dataset, database seeding, and ML."""

from typing import Dict, List

SYMPTOM_CATALOG: List[Dict[str, str]] = [
    {"name": "fever", "description": "Elevated body temperature above the normal baseline"},
    {"name": "cough", "description": "Dry or productive coughing reflex"},
    {"name": "sore_throat", "description": "Pain, scratchiness, or irritation in the throat"},
    {"name": "runny_nose", "description": "Nasal discharge or upper nasal congestion"},
    {"name": "sneezing", "description": "Frequent involuntary expulsion of air from the nose"},
    {"name": "body_aches", "description": "Generalized muscle soreness or tenderness"},
    {"name": "fatigue", "description": "Persistent tiredness or reduced physical energy"},
    {"name": "headache", "description": "Pain, throbbing, or pressure in the head"},
    {"name": "shortness_of_breath", "description": "Difficulty breathing or feeling winded"},
    {"name": "chest_discomfort", "description": "Mild tightness, heaviness, or soreness in the chest"},
    {"name": "nausea", "description": "Queasy stomach sensation or urge to vomit"},
    {"name": "vomiting", "description": "Forceful expulsion of stomach contents"},
    {"name": "diarrhea", "description": "Frequent loose or watery bowel movements"},
    {"name": "abdominal_pain", "description": "Cramping or aching discomfort in the stomach area"},
    {"name": "loss_of_appetite", "description": "Noticeably reduced desire to eat food"},
    {"name": "chills", "description": "Feeling cold accompanied by shivering"},
    {"name": "sweating", "description": "Unusual perspiration not explained by heat or exercise"},
    {"name": "dizziness", "description": "Feeling lightheaded, faint, or unsteady"},
    {"name": "itchy_eyes", "description": "Irritation or itching sensation around the eyes"},
    {"name": "watery_eyes", "description": "Excess tear production or ocular irritation"},
    {"name": "skin_rash", "description": "Red, inflamed, or bumpy areas on the skin"},
    {"name": "itching", "description": "Skin irritation creating an urge to scratch"},
    {"name": "joint_pain", "description": "Aching, stiffness, or discomfort in joints"},
    {"name": "sinus_pressure", "description": "Fullness or tenderness around cheeks and forehead"},
    {"name": "heartburn", "description": "Burning sensation behind the breastbone after eating"},
    {"name": "bloating", "description": "Feeling of fullness, swelling, or gas in the abdomen"},
    {"name": "sensitivity_to_light", "description": "Visual discomfort in normal or bright lighting"},
    {"name": "dehydration", "description": "Dry mouth, increased thirst, or low fluid levels"},
]

SYMPTOM_NAMES: List[str] = [item["name"] for item in SYMPTOM_CATALOG]
