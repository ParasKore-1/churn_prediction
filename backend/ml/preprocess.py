import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
import joblib

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(BASE_DIR, "..", ".."))
DATA_PATH = os.path.join(PROJECT_ROOT, "data", "telco_churn.csv")
ALT_DATA_PATH = os.path.join(PROJECT_ROOT, "data", "WA_Fn-UseC_-Telco-Customer-Churn.csv")
PREPROCESSOR_PATH = os.path.join(BASE_DIR, "preprocessor.joblib")

# Column definitions
NUMERIC_FEATURES = ["tenure", "MonthlyCharges", "TotalCharges"]
CATEGORICAL_FEATURES = [
    "gender",
    "SeniorCitizen",
    "Partner",
    "Dependents",
    "PhoneService",
    "MultipleLines",
    "InternetService",
    "OnlineSecurity",
    "OnlineBackup",
    "DeviceProtection",
    "TechSupport",
    "StreamingTV",
    "StreamingMovies",
    "Contract",
    "PaperlessBilling",
    "PaymentMethod",
]
TARGET_COLUMN = "Churn"


def load_raw_data(filepath=None):
    """Loads and performs initial cleaning on Telco Customer Churn dataset."""
    if filepath is None:
        filepath = DATA_PATH if os.path.exists(DATA_PATH) else ALT_DATA_PATH

    df = pd.read_csv(filepath)

    # Clean TotalCharges: convert whitespace / blank to NaN, then fill with 0.0 (since tenure == 0)
    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"].astype(str).str.strip(), errors="coerce")
    df["TotalCharges"] = df["TotalCharges"].fillna(0.0)

    # Clean SeniorCitizen to string category or int
    df["SeniorCitizen"] = df["SeniorCitizen"].astype(int)

    return df


def build_preprocessor():
    """Builds a scikit-learn ColumnTransformer for numeric and categorical features."""
    numeric_transformer = StandardScaler()
    categorical_transformer = OneHotEncoder(drop="first", handle_unknown="ignore", sparse_output=False)

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERIC_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ]
    )
    return preprocessor


def get_feature_names(preprocessor):
    """Extracts output feature names from the fitted ColumnTransformer."""
    feature_names = []
    # Numeric features
    feature_names.extend(NUMERIC_FEATURES)
    # Categorical one-hot encoded features
    cat_encoder = preprocessor.named_transformers_["cat"]
    cat_names = cat_encoder.get_feature_names_out(CATEGORICAL_FEATURES)
    feature_names.extend(list(cat_names))
    return feature_names


def prepare_and_save_data(filepath=None):
    """Preprocesses raw data, splits into train/test sets, fits preprocessor, and saves artifacts."""
    df = load_raw_data(filepath)

    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES].copy()
    y = df[TARGET_COLUMN].map({"Yes": 1, "No": 0}).astype(int)

    # 80/20 Stratified Split
    X_train_raw, X_test_raw, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    # Fit preprocessor on training data only
    preprocessor = build_preprocessor()
    X_train = preprocessor.fit_transform(X_train_raw)
    X_test = preprocessor.transform(X_test_raw)

    feature_names = get_feature_names(preprocessor)

    # Save fitted preprocessor
    os.makedirs(BASE_DIR, exist_ok=True)
    joblib.dump(preprocessor, PREPROCESSOR_PATH)
    print(f" Saved fitted preprocessor to {PREPROCESSOR_PATH}")
    print(f" Train shape: {X_train.shape}, Test shape: {X_test.shape}")
    print(f" Total encoded features: {len(feature_names)}")
    print(f" Target class balance (Train): {np.bincount(y_train)} (Positive class: {np.mean(y_train)*100:.2f}%)")

    return {
        "X_train": X_train,
        "X_test": X_test,
        "y_train": y_train.values,
        "y_test": y_test.values,
        "X_train_raw": X_train_raw,
        "X_test_raw": X_test_raw,
        "feature_names": feature_names,
        "preprocessor": preprocessor,
    }


def preprocess_single_record(record: dict, preprocessor=None):
    """Transforms a single customer dictionary into the model feature vector."""
    if preprocessor is None:
        preprocessor = joblib.load(PREPROCESSOR_PATH)

    df_record = pd.DataFrame([record])

    # Ensure numeric columns
    for col in NUMERIC_FEATURES:
        if col in df_record.columns:
            df_record[col] = pd.to_numeric(df_record[col], errors="coerce").fillna(0.0)
        else:
            df_record[col] = 0.0

    # Ensure categorical columns
    for col in CATEGORICAL_FEATURES:
        if col not in df_record.columns:
            df_record[col] = "No"
        if col == "SeniorCitizen":
            df_record[col] = int(df_record[col])

    X_transformed = preprocessor.transform(df_record[NUMERIC_FEATURES + CATEGORICAL_FEATURES])
    return X_transformed


if __name__ == "__main__":
    prepare_and_save_data()
