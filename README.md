# 🛡️ ChurnGuard AI — Customer Churn Prediction & Retention Intelligence Dashboard

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB.svg?logo=react&logoColor=black)](https://reactjs.org/)
[![XGBoost](https://img.shields.io/badge/XGBoost-3.4+-eb5424.svg?logo=xgboost&logoColor=white)](https://xgboost.readthedocs.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4+-38B2AC.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-336791.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

An enterprise-grade, full-stack Machine Learning & Analytical Retention Dashboard built with **Python (pandas, scikit-learn, XGBoost)**, **FastAPI + SQLAlchemy**, and **React (Vite + TailwindCSS + Recharts)**.

Designed to proactively detect at-risk telecom customers, quantify revenue at risk, uncover root-cause churn drivers, and empower retention teams with a real-time **"What-If" AI Retention Simulator**.

---

## 📸 Architecture & Workflow Overview

```
                          ┌────────────────────────────┐
                          │   IBM Telco Dataset        │
                          │   (7,043 Customer Records) │
                          └─────────────┬──────────────┘
                                        │
                         [ Data Cleaning & Feature Eng ]
                         - Handle blank TotalCharges
                         - ColumnTransformer (OHE + Scaler)
                         - 80/20 Stratified Train/Test Split
                                        │
               ┌────────────────────────┴────────────────────────┐
               ▼                                                 ▼
   [ Logistic Regression (Baseline) ]                [ XGBoost Classifier ]
   - class_weight='balanced'                         - scale_pos_weight=2.77
   - Accuracy: 73.81% | Recall: 78.34%               - Accuracy: 75.23% | Recall: 79.95%
   - ROC-AUC: 0.8417                                 - ROC-AUC: 0.8448 (BEST)
               └────────────────────────┬────────────────────────┘
                                        │
                           [ Model Serialization ]
                           - model.joblib & preprocessor.joblib
                           - feature_importances.json & metrics.json
                                        │
                                        ▼
    ┌───────────────────────────────────────────────────────────────────────┐
    │                      FastAPI Backend API (Port 8000)                  │
    │  - SQLAlchemy DB Layer (SQLite / PostgreSQL)                          │
    │  - POST /predict (Real-time single customer inference)                │
    │  - GET /analytics/churn-summary (Raw SQL with AVG() OVER PARTITION)   │
    │  - GET /customers (Paginated, filterable by risk level & contract)    │
    │  - GET /analytics/at-risk & /analytics/overview (MRR at Risk)         │
    └───────────────────────────────────┬───────────────────────────────────┘
                                        │
                                        ▼
    ┌───────────────────────────────────────────────────────────────────────┐
    │                   React + Vite Dashboard (Port 5173)                  │
    │  - Executive KPI Cards ($142k Monthly Revenue at Risk)                │
    │  - Recharts: Churn by Contract, Tenure Bucket & Top 10 Churn Drivers  │
    │  - Interactive At-Risk Customer Directory with Risk Meters            │
    │  - Customer Detail Dossier with Root-Cause Diagnostics                │
    │  - Real-Time "What-If" Retention Strategy Simulator                   │
    └───────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Real Model Performance Benchmarks

Evaluated on an **80/20 stratified holdout test set ($N = 1,409$ customers)**:

| Model Architecture | Accuracy | Precision | Recall (Sensitivity) | F1-Score | ROC-AUC | Status |
|---|---|---|---|---|---|---|
| **Logistic Regression (Balanced)** | 73.81% | 50.43% | 78.34% | 0.6136 | 0.8417 | Baseline |
| **Logistic Regression + SMOTE** | 73.95% | 50.59% | 79.68% | 0.6189 | 0.8401 | Oversampling |
| **XGBoost Classifier (Tuned)** | **75.23%** | **52.18%** | **79.95%** | **0.6315** | **0.8448** | **Production Model** |

### XGBoost Test Confusion Matrix Breakdown ($N = 1,409$):
- **True Negatives (TN)**: `761` (Correctly identified loyal customers)
- **True Positives (TP)**: `299` (Successfully flagged churners — **79.95% Recall**)
- **False Positives (FP)**: `274` (Safe accounts sent retention offer — low cost)
- **False Negatives (FN)**: `75` (Missed churners — minimized)

---

## 🧠 Key Interview Talking Points & Domain Insights

### 1. Why XGBoost over Logistic Regression?
- **Non-Linear Interactions**: XGBoost naturally captures complex feature interactions (e.g., *Fiber optic internet* combined with *No Tech Support* significantly multiplies churn risk vs either feature in isolation).
- **Higher ROC-AUC & Accuracy**: XGBoost achieved **0.8448 ROC-AUC** and **75.23% Accuracy**, compared to 0.8417 ROC-AUC for Logistic Regression.
- **Handling Class Imbalance**: Tuned via `scale_pos_weight = 2.77` (ratio of non-churners to churners: $4139 / 1495$).

### 2. Why Recall > Precision in Customer Retention?
- In telecom customer churn, the business cost of a **False Negative** (losing a customer worth ~$600–$1,200 lifetime value + replacement CAC) is **20x to 40x higher** than the cost of a **False Positive** (sending a $15–$30 discount retention offer to someone who wasn't going to leave).
- Optimizing for **~80% Recall** ensures that 4 out of every 5 churners are flagged in time for intervention.

### 3. Top Behavioral Churn Drivers (from Feature Importance):
1. **Contract Type (Two-year / One-year)**: $-0.2678$ importance (Strongest protective factor against churn).
2. **Contract Type (Month-to-month)**: $+0.1847$ (Increases churn rate to 56.26%).
3. **Internet Service (Fiber optic without Tech Support)**: $+0.1106$ (High pricing + outage frustration leads to 41.8% churn).
4. **Payment Method (Electronic Check)**: $+0.0445$ (Lack of auto-pay reduces customer stickiness).
5. **Tenure Window ($\le 12$ months)**: $+0.0261$ (68.42% churn in the first year).

---

## 🗄️ Advanced SQL Analytics (Window Function Deep Dive)

The endpoint `GET /analytics/churn-summary` executes the following raw SQL query using the window function `AVG() OVER (PARTITION BY contract_type)`:

```sql
WITH customer_segments AS (
    SELECT
        contract_type,
        payment_method,
        CASE
            WHEN tenure <= 12 THEN '0-12m'
            WHEN tenure <= 24 THEN '12-24m'
            ELSE '24m+'
        END AS tenure_bucket,
        churn_predicted_probability
    FROM customers
)
SELECT
    contract_type,
    payment_method,
    tenure_bucket,
    COUNT(*) AS total_customers,
    SUM(CASE WHEN churn_predicted_probability >= 0.5 THEN 1 ELSE 0 END) AS predicted_churners,
    ROUND(AVG(churn_predicted_probability) * 100, 2) AS avg_churn_rate,
    -- WINDOW FUNCTION: computes the overall average churn rate across each contract type
    ROUND(AVG(churn_predicted_probability) OVER (PARTITION BY contract_type) * 100, 2) AS contract_avg_churn_rate
FROM customer_segments
GROUP BY contract_type, payment_method, tenure_bucket
ORDER BY contract_type, avg_churn_rate DESC;
```

### Why this query is powerful:
- **Partitioning without subquery joins**: While `GROUP BY` collapses rows down to fine-grained `(contract, payment, tenure)` triplets, the window function `AVG(...) OVER (PARTITION BY contract_type)` calculates the macro average across the entire contract group in a single pass.
- **Immediate benchmarking**: Enables the dashboard to highlight whether a specific payment cohort (e.g. *Electronic Check on Month-to-Month*) is churning above or below the contract baseline.

---

## 🚀 Quickstart Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Clone & Set Up Backend

```bash
# Navigate to project root
cd churn-prediction

# Install Python dependencies
pip install -r backend/requirements.txt

# (Optional) Run ML Training Pipeline to regenerate models & metrics
python backend/ml/train_model.py

# Seed database with 7,043 customers and batch predictions
python -m backend.app.seed

# Start FastAPI backend server
uvicorn backend.app.main:app --reload --port 8000
```
API will be live at: `http://localhost:8000` (Swagger docs: `http://localhost:8000/docs`).

### 2. Set Up Frontend Dashboard

```bash
# In a separate terminal, navigate to frontend/
cd frontend

# Install Node dependencies
npm install

# Start Vite dev server
npm run dev
```
Dashboard will be live at: `http://localhost:5173`.

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | System health check & inference engine status |
| `GET` | `/analytics/overview` | Executive KPIs (Total Customers, Predicted Churn %, MRR at Risk) |
| `GET` | `/analytics/churn-summary` | SQL window function churn rates by contract, tenure & payment |
| `GET` | `/analytics/at-risk` | High-risk customer list sorted by churn probability descending |
| `GET` | `/analytics/drivers` | Global XGBoost feature importances & directional weights |
| `GET` | `/analytics/model-metrics` | Performance benchmark metrics (LR, SMOTE, XGBoost) |
| `GET` | `/customers` | Paginated directory with risk, contract, and search filters |
| `GET` | `/customers/{id}` | Single customer profile with personalized risk root causes & retention playbook |
| `POST` | `/predict` | Real-time ML inference for custom customer feature payload |

---

## 💼 Resume Bullet Points (Ready to Copy)

- **Engineered an end-to-end Customer Churn Prediction & Retention Platform** using **Python (XGBoost, scikit-learn)**, **FastAPI**, and **React**, achieving **79.95% Recall** and **0.8448 ROC-AUC** across 7,043 customer accounts.
- **Constructed an interactive "What-If" Retention Strategy Simulator** reducing simulated customer churn propensity by up to **69%** via contract term migration and service bundle incentives.
- **Architected high-throughput analytical SQL queries with Window Functions** (`AVG() OVER (PARTITION BY contract_type)`), segmenting $142k/mo in at-risk ARR by contract tier and tenure cohorts.
- **Designed a full-stack REST API with FastAPI & SQLAlchemy**, implementing real-time model inference, automated database seeding, and modular data preprocessing pipelines.

---

## 📄 License
MIT License. Built for portfolio & enterprise analytics demonstration.
