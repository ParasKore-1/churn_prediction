import os
import joblib
import pandas as pd
import numpy as np
from sqlalchemy.orm import Session

from backend.app.db import engine, SessionLocal, Base
from backend.app.models.customer import Customer
from backend.ml.preprocess import (
    load_raw_data,
    NUMERIC_FEATURES,
    CATEGORICAL_FEATURES,
    PREPROCESSOR_PATH,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "ml", "model.joblib")


def assign_risk_label(probability: float) -> str:
    if probability >= 0.60:
        return "High"
    elif probability >= 0.35:
        return "Medium"
    else:
        return "Low"


def seed_database(force: bool = False):
    """Seeds the database with Telco customers and their ML-predicted churn risks."""
    print("=" * 80)
    print(" SEEDING DATABASE WITH TELCO CUSTOMERS & PREDICTIONS")
    print("=" * 80)

    # 1. Create tables if they do not exist
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()
    try:
        existing_count = db.query(Customer).count()
        if existing_count > 0 and not force:
            print(f" Database already contains {existing_count} customers. Skipping seed (use force=True to re-seed).")
            return existing_count

        if existing_count > 0 and force:
            print(f" Clearing {existing_count} existing customer records...")
            db.query(Customer).delete()
            db.commit()

        # 2. Load dataset
        print(" Loading raw customer data from CSV...")
        df = load_raw_data()
        total_rows = len(df)
        print(f" Loaded {total_rows} customer records.")

        # 3. Load preprocessor and model for batch inference
        print(" Loading ML preprocessor and model...")
        preprocessor = joblib.load(PREPROCESSOR_PATH)
        model = joblib.load(MODEL_PATH)

        # 4. Transform features and predict churn probabilities in vectorized batch
        print(" Computing batch churn probabilities with XGBoost...")
        X_features = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
        X_transformed = preprocessor.transform(X_features)
        y_probas = model.predict_proba(X_transformed)[:, 1]

        # 5. Build mapping dicts for high-speed bulk insert
        print(" Preparing records for bulk insertion...")
        records = []
        for idx, row in df.iterrows():
            prob = float(y_probas[idx])
            risk = assign_risk_label(prob)
            records.append({
                "customer_id": str(row["customerID"]),
                "gender": str(row.get("gender", "")),
                "senior_citizen": int(row.get("SeniorCitizen", 0)),
                "partner": str(row.get("Partner", "")),
                "dependents": str(row.get("Dependents", "")),
                "tenure": int(row.get("tenure", 0)),
                "phone_service": str(row.get("PhoneService", "")),
                "multiple_lines": str(row.get("MultipleLines", "")),
                "internet_service": str(row.get("InternetService", "")),
                "online_security": str(row.get("OnlineSecurity", "")),
                "online_backup": str(row.get("OnlineBackup", "")),
                "device_protection": str(row.get("DeviceProtection", "")),
                "tech_support": str(row.get("TechSupport", "")),
                "streaming_tv": str(row.get("StreamingTV", "")),
                "streaming_movies": str(row.get("StreamingMovies", "")),
                "contract_type": str(row.get("Contract", "")),
                "paperless_billing": str(row.get("PaperlessBilling", "")),
                "payment_method": str(row.get("PaymentMethod", "")),
                "monthly_charges": float(row.get("MonthlyCharges", 0.0)),
                "total_charges": float(row.get("TotalCharges", 0.0)),
                "churn_actual": str(row.get("Churn", "")),
                "churn_predicted_probability": round(prob, 4),
                "churn_risk_label": risk,
            })

        # 6. Bulk Insert
        print(f" Bulk inserting {len(records)} records...")
        db.bulk_insert_mappings(Customer, records)
        db.commit()

        # Statistics
        high_risk = sum(1 for c in records if c["churn_risk_label"] == "High")
        med_risk = sum(1 for c in records if c["churn_risk_label"] == "Medium")
        low_risk = sum(1 for c in records if c["churn_risk_label"] == "Low")

        print(" Seeding successful!")
        print(f" -> Total records : {len(records)}")
        print(f" -> High Risk     : {high_risk} ({high_risk/total_rows*100:.1f}%)")
        print(f" -> Medium Risk   : {med_risk} ({med_risk/total_rows*100:.1f}%)")
        print(f" -> Low Risk      : {low_risk} ({low_risk/total_rows*100:.1f}%)")
        print("=" * 80)
        return len(records)

    except Exception as e:
        db.rollback()
        print(f" Error during seeding: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database(force=True)
