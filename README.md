# HealthTrack AI – AI-Powered Symptom Checker

> **Important Medical Disclaimer:** HealthTrack AI is an educational and informational prototype trained on a synthetic dataset. It **does not** diagnose diseases, provide medical advice, or output clinically validated probabilities. Always consult a qualified healthcare professional for medical concerns, and seek emergency care immediately for severe or worsening symptoms.

---

## 1. Project Overview

**HealthTrack AI** is a full-stack AI/ML web application built for the **AidenAI AI/ML Freshers (0–1 years)** technical challenge. Users select one or more symptoms through an accessible, searchable healthcare dashboard and receive the top three potential health conditions ranked by a Scikit-learn **Logistic Regression** model, along with relative confidence scores, visual confidence indicators, timestamps, and persistent MySQL prediction history.

---

## 2. Core Features

- **Searchable Multi-Symptom Selector:** Filter and toggle 28 supported symptoms with instant selection chips and validation (`"Please enter at least one symptom"` when empty).
- **Binary Feature ML Pipeline:** Converts selected symptoms into a 28-dimensional binary feature vector (`0`/`1`) and predicts the top 3 potential conditions using a Joblib-serialized Logistic Regression classifier.
- **Confidence Visualization:** Displays ranked condition cards, numeric confidence scores, progress bar charts, selected symptoms, and timestamps—explicitly noting that scores are non-clinical model outputs.
- **MySQL Prediction History:** Saves prediction records to MySQL 8 via SQLAlchemy and provides a dedicated History page and detailed Results view.
- **Centralized Error Handling:** Handles empty inputs, unrecognized symptoms, missing/corrupt model files, inference errors (`"Unable to predict conditions at this time"`), database outages, and API connectivity errors.
- **Responsive Healthcare UI:** White-and-emerald healthcare dashboard with loading, empty, and error states across desktop and mobile viewports.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 15, React 19, TypeScript (strict), Tailwind CSS, Lucide React |
| **Backend** | Python 3.14, FastAPI, Pydantic, Pydantic Settings, SQLAlchemy 2, PyMySQL |
| **Database** | MySQL 8 (`healthtrack_ai`) |
| **Machine Learning** | Scikit-learn (Logistic Regression), Pandas, NumPy, Joblib |
| **Testing** | Pytest, FastAPI TestClient, HTTPX |

---

## 4. Project Architecture

```text
healthtrack-ai/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── pytest.ini
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── database.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── symptom.py
│   │   │   └── prediction.py
│   │   ├── schemas/
│   │   │   ├── prediction.py
│   │   │   └── symptom.py
│   │   ├── routes/
│   │   │   ├── prediction.py
│   │   │   └── symptom.py
│   │   ├── services/
│   │   │   └── prediction_service.py
│   │   ├── ml/
│   │   │   ├── symptom_catalog.py
│   │   │   ├── generate_dataset.py
│   │   │   ├── train_model.py
│   │   │   ├── predict.py
│   │   │   ├── metrics.json
│   │   │   └── model.pkl
│   └── tests/
│       ├── conftest.py
│       ├── test_ml.py
│       └── test_api.py
└── frontend/
    ├── .env.example
    ├── next.config.ts
    ├── package.json
    ├── postcss.config.mjs
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── app/
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── results/
    │   │   └── page.tsx
    │   ├── history/
    │   │   └── page.tsx
    │   └── about/
    │       └── page.tsx
    ├── components/
    │   ├── ConfidenceChart.tsx
    │   ├── MedicalDisclaimer.tsx
    │   ├── Navbar.tsx
    │   ├── PredictionCard.tsx
    │   └── SymptomForm.tsx
    ├── lib/
    │   └── api.ts
    └── types/
        └── prediction.ts
```

---

## 5. Database Setup (MySQL 8)

Database name: `healthtrack_ai`

Tables defined by SQLAlchemy ORM models (`backend/app/models/`) and initialized/seeded via `backend/app/core/database.py`:
1. `users` (`id`, `username`, `email`, `password_hash`, `is_active`, `created_at`, `updated_at`)
2. `symptoms` (`id`, `name`, `description`, `is_active`, `created_at`)
3. `predictions` (`id`, `user_id` FK -> `users.id`, `symptoms` JSON, `predicted_conditions` JSON, `model_name`, `model_version`, `created_at`)

### Create Database (Windows PowerShell)

Create the `healthtrack_ai` database (and optional dedicated user) in MySQL 8; FastAPI automatically creates missing tables and seeds the 28 symptoms on startup via `init_db()` and `run_seed()`:

```sql
CREATE DATABASE IF NOT EXISTS healthtrack_ai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'healthtrack_user'@'localhost' IDENTIFIED BY 'CHANGE_ME_PASSWORD';
GRANT ALL PRIVILEGES ON healthtrack_ai.* TO 'healthtrack_user'@'localhost';
FLUSH PRIVILEGES;
```

---

## 6. Backend Installation & Running (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Configure environment variables
Copy-Item .env.example .env
# Edit backend\.env with your MySQL credentials in DATABASE_URL
```

### Train the ML Model

```powershell
# (Optional) Regenerate synthetic dataset
.\.venv\Scripts\python.exe -m app.ml.generate_dataset

# Train Logistic Regression, evaluate metrics, and save app/ml/model.pkl
.\.venv\Scripts\python.exe -m app.ml.train_model
```

### Start the FastAPI Server

```powershell
# Using Uvicorn
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 0.0.0.0 --port 8000

# Or using FastAPI CLI
.\.venv\Scripts\fastapi.exe dev app/main.py --port 8000
```

Interactive Swagger docs: `http://localhost:8000/docs`

---

## 7. Frontend Installation & Running (Windows PowerShell)

> **Note on Windows PowerShell Execution Policy:** If `npm.ps1` is blocked by execution policy, invoke `npm.cmd` and `npx.cmd`.

```powershell
cd frontend
Copy-Item .env.example .env.local
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:3000` in your browser.

---

## 8. API Documentation

Base URL: `http://localhost:8000/api/v1`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Returns API, database connectivity, and ML model readiness status |
| `GET` | `/api/v1/symptoms` | Lists active symptoms (`?search=` query parameter supported) |
| `POST` | `/api/v1/predictions` | Predicts top 3 conditions and saves record (`save: true` by default) |
| `GET` | `/api/v1/predictions` | Lists saved prediction history (`limit`, `offset`) |
| `GET` | `/api/v1/predictions/{prediction_id}` | Retrieves a single saved prediction record |

### Example Request (`POST /api/v1/predictions`)

```json
{
  "symptoms": ["fever", "body_aches", "chills", "fatigue"],
  "save": true
}
```

### Example Response (`201 Created`)

```json
{
  "id": 1,
  "user_id": null,
  "saved": true,
  "symptoms": ["fever", "body_aches", "chills", "fatigue"],
  "predicted_conditions": [
    {
      "condition": "Seasonal Influenza (Flu)",
      "confidence_score": 0.9924,
      "confidence_percentage": 99.24,
      "rank": 1
    },
    {
      "condition": "Acute Bronchitis",
      "confidence_score": 0.0041,
      "confidence_percentage": 0.41,
      "rank": 2
    },
    {
      "condition": "Dehydration / Heat Exhaustion",
      "confidence_score": 0.0018,
      "confidence_percentage": 0.18,
      "rank": 3
    }
  ],
  "model_name": "LogisticRegressionSymptomClassifier",
  "model_version": "1.0.0",
  "disclaimer": "Educational prototype only: confidence scores represent relative Logistic Regression model outputs on a synthetic dataset, not clinically validated probabilities or medical advice.",
  "created_at": "2026-12-09T10:30:00Z"
}
```

### Error Responses

- Empty symptom list (`422`): `{"detail": "Please enter at least one symptom"}`
- Unrecognized symptom (`422`): `{"detail": "Unrecognized symptom(s): ..."}`
- Model load/prediction error (`503`/`500`): `{"detail": "Unable to predict conditions at this time"}`

---

## 9. Machine Learning Documentation

### 9.1 Mock Dataset Creation
`backend/app/ml/generate_dataset.py` deterministically (`seed=42`) generates **1,200 synthetic samples** (120 rows across 10 conditions). Each row contains **28 binary symptom columns** (`0` or `1`) plus the target `condition` label, with a `3%` background noise rate and a minimum of 2 active symptoms per sample.

### 9.2 Feature Engineering
No TF-IDF or text embedding is used. Incoming symptom names are normalized to lowercase `snake_case`, validated against the 28 canonical features in `symptom_catalog.py`, and mapped into a 28-element binary numerical vector (`1` if present, `0` if absent).

### 9.3 Model Selection & Training Process
- **Algorithm:** `sklearn.linear_model.LogisticRegression(max_iter=1000, random_state=42, C=1.0)`
- **Split:** Stratified 80/20 train/test split (`960` training rows, `240` test rows, `random_state=42`)
- **Serialization:** Saved via `joblib.dump` to `backend/app/ml/model.pkl` along with `feature_names`, `classes`, metadata, and evaluation metrics (`backend/app/ml/metrics.json`).

### 9.4 Evaluation Metrics (Measured on 240 Synthetic Test Samples)

| Metric | Weighted Average | Macro Average |
| --- | --- | --- |
| **Accuracy** | `0.9917` (99.17%) | — |
| **Precision** | `0.9918` | `0.9918` |
| **Recall** | `0.9917` | `0.9917` |
| **F1-Score** | `0.9917` | `0.9917` |

*(Source: `backend/app/ml/metrics.json`, generated directly by `python -m app.ml.train_model`.)*

### 9.5 Prediction Logic & Model Limitations
- **Prediction Logic:** `predict_proba` produces softmax class scores across all 10 conditions; the top 3 conditions are returned sorted descending by score.
- **Synthetic Data Bias:** High synthetic test accuracy reflects clean, rule-weighted synthetic profiles and **must not** be interpreted as real-world clinical accuracy.
- **No Severity, Duration, or Demographics:** Binary presence flags do not capture symptom duration, intensity, age, medical history, or comorbidities.
- **Closed Label Set:** The model can only rank the 10 conditions present in its training set and cannot detect conditions outside those 10 classes.

---

## 10. Testing Instructions

### Backend Unit & Integration Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

Tests use isolated SQLite temporary databases per test and verify ML dataset integrity, binary vectorization, model error handling, API validation messages, and CRUD prediction history persistence.

### Frontend Typecheck & Production Build

```powershell
cd frontend
npm.cmd run typecheck
npm.cmd run build
```

---

## 11. AI Usage Disclosure

- **AI Tools Used:** Antigravity AI coding assistant (Google DeepMind) was used to scaffold project boilerplate, generate synthetic dataset utilities, draft FastAPI routes/schemas, Next.js UI components, Pytest suites, and documentation.
- **Assisted Areas:** Initial file structure, SQLAlchemy ORM definitions, Pydantic validation schemas, Tailwind CSS dashboard layout, and unit/integration test scaffolding.
- **Manual Review & Verification:**
  - Verified database table columns, foreign keys, and environment-based configuration (`config.py`, `schema.sql`) against specification.
  - Executed `generate_dataset.py` and `train_model.py` locally to produce real, unfabricated evaluation metrics in `metrics.json`.
  - Executed `pytest`, TypeScript typechecking (`tsc --noEmit`), and Next.js production build (`next build`) to validate behavior end-to-end.
