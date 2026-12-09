"""Train and evaluate the HealthTrack AI Logistic Regression symptom classifier."""

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

import joblib
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split

from app.ml.generate_dataset import generate_synthetic_dataset
from app.ml.symptom_catalog import SYMPTOM_NAMES

MODEL_NAME = "LogisticRegressionSymptomClassifier"
MODEL_VERSION = "1.0.0"


def train_and_save_model(
    dataset_path: Path | None = None,
    model_output_path: Path | None = None,
    metrics_output_path: Path | None = None,
    test_size: float = 0.2,
    random_state: int = 42,
) -> Dict[str, Any]:
    """Train Logistic Regression on binary symptom features and persist artifacts."""
    app_dir = Path(__file__).resolve().parents[1]
    pkl_path = model_output_path or (app_dir / "ml" / "model.pkl")
    json_path = metrics_output_path or (app_dir / "ml" / "metrics.json")

    if dataset_path is not None and dataset_path.exists():
        df = pd.read_csv(dataset_path)
    else:
        df = generate_synthetic_dataset(output_path=dataset_path, seed=random_state)
    missing_cols = [col for col in [*SYMPTOM_NAMES, "condition"] if col not in df.columns]
    if missing_cols:
        raise ValueError(f"Dataset is missing expected columns: {missing_cols}")

    X = df[SYMPTOM_NAMES].astype(int)
    y = df["condition"].astype(str)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=test_size,
        random_state=random_state,
        stratify=y,
    )

    classifier = LogisticRegression(
        max_iter=1000,
        random_state=random_state,
        C=1.0,
    )
    classifier.fit(X_train, y_train)

    y_pred = classifier.predict(X_test)

    accuracy = float(accuracy_score(y_test, y_pred))
    precision_weighted = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
    recall_weighted = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
    f1_weighted = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))
    precision_macro = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
    recall_macro = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
    f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))

    per_class_report = classification_report(
        y_test,
        y_pred,
        output_dict=True,
        zero_division=0,
    )

    metrics: Dict[str, Any] = {
        "model_name": MODEL_NAME,
        "model_version": MODEL_VERSION,
        "dataset_rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "num_features": len(SYMPTOM_NAMES),
        "num_classes": int(y.nunique()),
        "accuracy": round(accuracy, 4),
        "precision_weighted": round(precision_weighted, 4),
        "recall_weighted": round(recall_weighted, 4),
        "f1_weighted": round(f1_weighted, 4),
        "precision_macro": round(precision_macro, 4),
        "recall_macro": round(recall_macro, 4),
        "f1_macro": round(f1_macro, 4),
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "synthetic_disclosure": (
            "Evaluated on a synthetic educational dataset; metrics do not represent "
            "clinical diagnostic performance."
        ),
        "classification_report": per_class_report,
    }

    artifact = {
        "model": classifier,
        "feature_names": list(SYMPTOM_NAMES),
        "classes": [str(label) for label in classifier.classes_],
        "model_name": MODEL_NAME,
        "model_version": MODEL_VERSION,
        "metrics": metrics,
    }

    pkl_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(artifact, pkl_path)

    json_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    return metrics


if __name__ == "__main__":
    results = train_and_save_model()
    print("Training complete. Evaluation summary:")
    for key in (
        "dataset_rows",
        "train_rows",
        "test_rows",
        "accuracy",
        "precision_weighted",
        "recall_weighted",
        "f1_weighted",
        "precision_macro",
        "recall_macro",
        "f1_macro",
    ):
        print(f"  {key}: {results[key]}")
