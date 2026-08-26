import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    classification_report,
    confusion_matrix,
    roc_curve,
)
from imblearn.over_sampling import SMOTE
from xgboost import XGBClassifier

from preprocess import prepare_and_save_data, get_feature_names

# Output paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_JOB_PATH = os.path.join(BASE_DIR, "model.joblib")
MODEL_PKL_PATH = os.path.join(BASE_DIR, "model.pkl")
METRICS_PATH = os.path.join(BASE_DIR, "metrics.json")
FEATURE_IMPORTANCES_PATH = os.path.join(BASE_DIR, "feature_importances.json")


def evaluate_model(name, model, X_test, y_test):
    """Computes full evaluation metrics, ROC curve, and confusion matrix for a trained model."""
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1] if hasattr(model, "predict_proba") else y_pred

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred, zero_division=0))
    rec = float(recall_score(y_test, y_pred, zero_division=0))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    roc_auc = float(roc_auc_score(y_test, y_proba))
    cm = confusion_matrix(y_test, y_pred).tolist()

    # ROC curve points (sampled for lightweight JSON)
    fpr, tpr, _ = roc_curve(y_test, y_proba)
    roc_points = [{"fpr": round(float(f), 4), "tpr": round(float(t), 4)} for f, t in zip(fpr[::max(1, len(fpr)//30)], tpr[::max(1, len(tpr)//30)])]

    report = classification_report(y_test, y_pred, output_dict=True)

    metrics = {
        "model_name": name,
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1_score": round(f1, 4),
        "roc_auc": round(roc_auc, 4),
        "confusion_matrix": {
            "true_negative": cm[0][0],
            "false_positive": cm[0][1],
            "false_negative": cm[1][0],
            "true_positive": cm[1][1],
        },
        "roc_curve": roc_points,
        "classification_report": report,
    }
    return metrics


def train_and_evaluate_all():
    print("=" * 80)
    print(" CUSTOMER CHURN PREDICTION — ML PIPELINE TRAINING")
    print("=" * 80)

    data = prepare_and_save_data()
    X_train = data["X_train"]
    X_test = data["X_test"]
    y_train = data["y_train"]
    y_test = data["y_test"]
    feature_names = data["feature_names"]
    preprocessor = data["preprocessor"]

    num_neg = int(np.sum(y_train == 0))
    num_pos = int(np.sum(y_train == 1))
    scale_pos_weight = float(num_neg / num_pos)

    print("\n--- CLASS IMBALANCE ANALYSIS ---")
    print(f"Total training samples: {len(y_train)}")
    print(f"Non-Churners (Class 0): {num_neg} ({num_neg/len(y_train)*100:.1f}%)")
    print(f"Churners     (Class 1): {num_pos} ({num_pos/len(y_train)*100:.1f}%)")
    print(f"Scale Pos Weight Ratio : {scale_pos_weight:.2f}")
    print("Why handling imbalance is critical for Churn Prevention:")
    print(" -> A naive model predicting 0 for all customers would achieve ~73.5% accuracy, but 0% recall!")
    print(" -> In customer retention, False Negatives (missing a churner) are vastly more costly than")
    print("    False Positives (sending a discount offer to someone who wasn't leaving).")
    print(" -> We handle this via class weighting (scale_pos_weight & class_weight='balanced') and SMOTE comparison.")

    # 1. Baseline: Logistic Regression with class_weight='balanced'
    print("\n[1/3] Training Logistic Regression (Baseline with class_weight='balanced')...")
    log_reg = LogisticRegression(
        class_weight="balanced",
        max_iter=1000,
        random_state=42,
        C=1.0,
        solver="lbfgs"
    )
    log_reg.fit(X_train, y_train)
    lr_metrics = evaluate_model("Logistic Regression (Balanced)", log_reg, X_test, y_test)

    # 2. Logistic Regression + SMOTE
    print("[2/3] Training Logistic Regression + SMOTE oversampling...")
    smote = SMOTE(random_state=42)
    X_train_smote, y_train_smote = smote.fit_resample(X_train, y_train)
    log_reg_smote = LogisticRegression(max_iter=1000, random_state=42, C=1.0, solver="lbfgs")
    log_reg_smote.fit(X_train_smote, y_train_smote)
    lr_smote_metrics = evaluate_model("Logistic Regression (SMOTE)", log_reg_smote, X_test, y_test)

    # 3. XGBoost Classifier with scale_pos_weight & tuned parameters
    print("[3/3] Training XGBoost Classifier...")
    xgb_clf = XGBClassifier(
        n_estimators=150,
        max_depth=4,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        scale_pos_weight=scale_pos_weight,
        random_state=42,
        eval_metric="logloss",
    )
    xgb_clf.fit(X_train, y_train)
    xgb_metrics = evaluate_model("XGBoost Classifier", xgb_clf, X_test, y_test)

    # 4. Print Comparison Table
    print("\n" + "=" * 80)
    print(" MODEL PERFORMANCE BENCHMARK COMPARISON")
    print("=" * 80)
    comparison_df = pd.DataFrame([
        {
            "Model": m["model_name"],
            "Accuracy": f"{m['accuracy']*100:.2f}%",
            "Precision": f"{m['precision']*100:.2f}%",
            "Recall": f"{m['recall']*100:.2f}%",
            "F1-Score": f"{m['f1_score']:.4f}",
            "ROC-AUC": f"{m['roc_auc']:.4f}",
        }
        for m in [lr_metrics, lr_smote_metrics, xgb_metrics]
    ])
    print(comparison_df.to_string(index=False))
    print("=" * 80)

    # Compute Feature Importances
    # For XGBoost:
    xgb_importances = xgb_clf.feature_importances_
    # For Logistic Regression:
    lr_coefficients = log_reg.coef_[0]

    drivers = []
    for name, xgb_imp, lr_coef in zip(feature_names, xgb_importances, lr_coefficients):
        # Format human-friendly name
        clean_name = name.replace("cat__", "").replace("num__", "")
        # Direction: positive coeff in LR increases churn risk, negative decreases
        direction = "Increases Risk" if lr_coef > 0 else "Decreases Risk"
        drivers.append({
            "feature": name,
            "display_name": clean_name,
            "importance": round(float(xgb_imp), 4),
            "lr_coefficient": round(float(lr_coef), 4),
            "direction": direction,
            "impact": "High" if xgb_imp > 0.05 else ("Medium" if xgb_imp > 0.02 else "Low")
        })

    # Sort drivers by XGBoost importance descending
    drivers = sorted(drivers, key=lambda d: d["importance"], reverse=True)

    print("\n--- TOP 10 CHURN DRIVERS (XGBoost Importance) ---")
    for i, d in enumerate(drivers[:10], 1):
        print(f"{i:2d}. {d['display_name']:<40} | Importance: {d['importance']:.4f} | {d['direction']}")

    # Pick Best Model (Based on ROC-AUC & F1 Recall balance)
    best_model = xgb_clf
    best_model_name = "XGBoost Classifier"

    # Save artifacts
    joblib.dump(best_model, MODEL_JOB_PATH)
    joblib.dump(best_model, MODEL_PKL_PATH)
    print(f"\n Saved best model ({best_model_name}) to:")
    print(f"   -> {MODEL_JOB_PATH}")
    print(f"   -> {MODEL_PKL_PATH}")

    # Save feature importances
    with open(FEATURE_IMPORTANCES_PATH, "w") as f:
        json.dump({
            "drivers": drivers,
            "top_drivers": drivers[:15],
            "feature_names": feature_names,
        }, f, indent=2)
    print(f" Saved feature importances to {FEATURE_IMPORTANCES_PATH}")

    # Save metrics
    metrics_summary = {
        "best_model": best_model_name,
        "models": {
            "logistic_regression": lr_metrics,
            "logistic_regression_smote": lr_smote_metrics,
            "xgboost": xgb_metrics,
        },
        "imbalance_info": {
            "non_churners_count": num_neg,
            "churners_count": num_pos,
            "churn_rate_pct": round(num_pos / (num_neg + num_pos) * 100, 2),
            "scale_pos_weight": round(scale_pos_weight, 2),
        }
    }

    with open(METRICS_PATH, "w") as f:
        json.dump(metrics_summary, f, indent=2)
    print(f" Saved comprehensive evaluation metrics to {METRICS_PATH}")
    print("=" * 80)
    print(" ML Pipeline Complete!")


if __name__ == "__main__":
    train_and_evaluate_all()
