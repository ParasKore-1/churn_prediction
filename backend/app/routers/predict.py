import os
import joblib
import pandas as pd
import numpy as np
from fastapi import APIRouter, HTTPException
from ..schemas import PredictionInput, PredictionResponse, RiskFactor
from backend.ml.preprocess import (
    NUMERIC_FEATURES,
    CATEGORICAL_FEATURES,
    PREPROCESSOR_PATH,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "..", "ml", "model.joblib")

router = APIRouter(prefix="/predict", tags=["Prediction"])

# Cache loaded artifacts
_preprocessor = None
_model = None


def get_ml_artifacts():
    global _preprocessor, _model
    if _preprocessor is None:
        _preprocessor = joblib.load(PREPROCESSOR_PATH)
    if _model is None:
        _model = joblib.load(MODEL_PATH)
    return _preprocessor, _model


def analyze_customer_risk_factors(input_dict: dict, prob: float):
    """Derives intuitive customer-level risk drivers and personalized retention actions."""
    factors = []
    actions = []

    contract = input_dict.get("contract_type", "Month-to-month")
    tenure = input_dict.get("tenure", 1)
    monthly = input_dict.get("monthly_charges", 70.0)
    internet = input_dict.get("internet_service", "Fiber optic")
    tech_support = input_dict.get("tech_support", "No")
    online_sec = input_dict.get("online_security", "No")
    payment = input_dict.get("payment_method", "Electronic check")
    paperless = input_dict.get("paperless_billing", "Yes")

    # Contract analysis
    if contract == "Month-to-month":
        factors.append(RiskFactor(
            factor="Contract Type: Month-to-Month",
            impact="High",
            direction="Increases Risk",
            description="Customers on month-to-month contracts have a 42.7% higher churn probability due to lack of lock-in."
        ))
        actions.append("Offer a 15% discount on upgrading to a 1-year or 2-year annual contract plan.")
    else:
        factors.append(RiskFactor(
            factor=f"Contract Type: {contract}",
            impact="High",
            direction="Decreases Risk",
            description="Annual contracts provide stability and lower churn propensity."
        ))

    # Tenure analysis
    if tenure <= 6:
        factors.append(RiskFactor(
            factor="Tenure: Early Stage (<= 6 months)",
            impact="High",
            direction="Increases Risk",
            description="The first 6 months are the highest risk window for customer attrition."
        ))
        actions.append("Trigger VIP onboarding check-in call with Customer Success manager.")
    elif tenure >= 24:
        factors.append(RiskFactor(
            factor=f"Tenure: Established ({tenure} months)",
            impact="Medium",
            direction="Decreases Risk",
            description="Long-standing relationship indicates strong brand loyalty."
        ))

    # Fiber & Tech Support
    if internet == "Fiber optic":
        if tech_support == "No":
            factors.append(RiskFactor(
                factor="High-Speed Fiber without Tech Support",
                impact="High",
                direction="Increases Risk",
                description="Fiber optic users with no dedicated tech support churn at twice the average rate during outages."
            ))
            actions.append("Provide complimentary 3-month Tech Support add-on package.")
        if online_sec == "No":
            factors.append(RiskFactor(
                factor="No Online Security Service",
                impact="Medium",
                direction="Increases Risk",
                description="Customers without cybersecurity protection report lower service satisfaction."
            ))
            actions.append("Bundle free Online Security Suite with current internet tier.")

    # Pricing & Payment Method
    if monthly > 80:
        factors.append(RiskFactor(
            factor=f"Premium Monthly Cost (${monthly:.2f}/mo)",
            impact="Medium",
            direction="Increases Risk",
            description="High monthly expenditure makes customer sensitive to competitor pricing."
        ))
        actions.append("Review usage metrics to suggest tailored loyalty bundle discount.")

    if payment == "Electronic check":
        factors.append(RiskFactor(
            factor="Payment Method: Electronic Check",
            impact="Medium",
            direction="Increases Risk",
            description="Manual payment methods have higher churn correlation than automated bank debit."
        ))
        actions.append("Offer a $5/month bill credit for enrolling in Auto-Pay via Credit Card / Direct Debit.")

    if not actions:
        actions.append("Customer shows stable profile. Continue standard proactive engagement cadence.")

    return factors, actions


@router.post("", response_model=PredictionResponse)
def predict_churn(payload: PredictionInput):
    """Performs real-time ML inference to predict customer churn probability and risk label."""
    try:
        preprocessor, model = get_ml_artifacts()

        data_dict = payload.model_dump()

        # Map field names to ML pipeline names
        col_mapping = {
            "gender": data_dict.get("gender", "Female"),
            "SeniorCitizen": data_dict.get("senior_citizen", 0),
            "Partner": data_dict.get("partner", "No"),
            "Dependents": data_dict.get("dependents", "No"),
            "tenure": data_dict.get("tenure", 1),
            "PhoneService": data_dict.get("phone_service", "Yes"),
            "MultipleLines": data_dict.get("multiple_lines", "No"),
            "InternetService": data_dict.get("internet_service", "Fiber optic"),
            "OnlineSecurity": data_dict.get("online_security", "No"),
            "OnlineBackup": data_dict.get("online_backup", "No"),
            "DeviceProtection": data_dict.get("device_protection", "No"),
            "TechSupport": data_dict.get("tech_support", "No"),
            "StreamingTV": data_dict.get("streaming_tv", "No"),
            "StreamingMovies": data_dict.get("streaming_movies", "No"),
            "Contract": data_dict.get("contract_type", "Month-to-month"),
            "PaperlessBilling": data_dict.get("paperless_billing", "Yes"),
            "PaymentMethod": data_dict.get("payment_method", "Electronic check"),
            "MonthlyCharges": float(data_dict.get("monthly_charges", 70.0)),
            "TotalCharges": float(data_dict.get("total_charges") if data_dict.get("total_charges") is not None else (data_dict.get("tenure", 1) * data_dict.get("monthly_charges", 70.0))),
        }

        df_input = pd.DataFrame([col_mapping])
        X_transformed = preprocessor.transform(df_input[NUMERIC_FEATURES + CATEGORICAL_FEATURES])

        # Predict probability
        proba = float(model.predict_proba(X_transformed)[0, 1])
        binary_pred = int(proba >= 0.5)

        if proba >= 0.60:
            risk_label = "High"
        elif proba >= 0.35:
            risk_label = "Medium"
        else:
            risk_label = "Low"

        # Confidence: distance from uncertainty boundary 0.5
        confidence = float(abs(proba - 0.5) * 2.0)

        factors, actions = analyze_customer_risk_factors(data_dict, proba)

        return PredictionResponse(
            churn_predicted_probability=round(proba, 4),
            churn_risk_label=risk_label,
            prediction_binary=binary_pred,
            confidence_score=round(confidence, 4),
            contributing_factors=factors,
            recommended_retention_actions=actions,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")
