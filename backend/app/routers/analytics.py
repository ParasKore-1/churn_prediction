import os
import json
from typing import List
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text, func

from ..db import get_db
from ..models.customer import Customer
from ..schemas import (
    ChurnSummaryResponse,
    ChurnSummaryRow,
    OverviewMetrics,
    ChurnDriversResponse,
    ModelMetricsResponse,
    CustomerSummary,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FEATURE_IMPORTANCES_PATH = os.path.join(BASE_DIR, "..", "..", "ml", "feature_importances.json")
METRICS_PATH = os.path.join(BASE_DIR, "..", "..", "ml", "metrics.json")

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/overview", response_model=OverviewMetrics)
def get_overview_metrics(db: Session = Depends(get_db)):
    """Computes executive-level KPI metrics across all customers."""
    total_customers = db.query(func.count(Customer.customer_id)).scalar() or 0
    if total_customers == 0:
        return OverviewMetrics(
            total_customers=0,
            predicted_churn_rate=0.0,
            actual_churn_rate=0.0,
            high_risk_count=0,
            medium_risk_count=0,
            low_risk_count=0,
            monthly_revenue_at_risk=0.0,
            total_monthly_revenue=0.0,
        )

    avg_predicted_churn = db.query(func.avg(Customer.churn_predicted_probability)).scalar() or 0.0
    
    actual_churn_count = db.query(func.count(Customer.customer_id)).filter(Customer.churn_actual == "Yes").scalar() or 0
    actual_churn_rate = (actual_churn_count / total_customers) * 100

    high_risk_count = db.query(func.count(Customer.customer_id)).filter(Customer.churn_risk_label == "High").scalar() or 0
    medium_risk_count = db.query(func.count(Customer.customer_id)).filter(Customer.churn_risk_label == "Medium").scalar() or 0
    low_risk_count = db.query(func.count(Customer.customer_id)).filter(Customer.churn_risk_label == "Low").scalar() or 0

    total_monthly_revenue = db.query(func.sum(Customer.monthly_charges)).scalar() or 0.0

    # Monthly revenue at risk: sum of monthly_charges for High risk customers (prob >= 0.6)
    revenue_at_risk = db.query(
        func.sum(Customer.monthly_charges * Customer.churn_predicted_probability)
    ).filter(Customer.churn_predicted_probability >= 0.5).scalar() or 0.0

    return OverviewMetrics(
        total_customers=total_customers,
        predicted_churn_rate=round(avg_predicted_churn * 100, 2),
        actual_churn_rate=round(actual_churn_rate, 2),
        high_risk_count=high_risk_count,
        medium_risk_count=medium_risk_count,
        low_risk_count=low_risk_count,
        monthly_revenue_at_risk=round(revenue_at_risk, 2),
        total_monthly_revenue=round(total_monthly_revenue, 2),
    )


@router.get("/churn-summary", response_model=ChurnSummaryResponse)
def get_churn_summary(db: Session = Depends(get_db)):
    """Executes advanced raw SQL with window function AVG() OVER (PARTITION BY contract_type)
    to calculate segment churn rates and benchmark them against contract group averages."""
    raw_sql = """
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
        ROUND(AVG(churn_predicted_probability) OVER (PARTITION BY contract_type) * 100, 2) AS contract_avg_churn_rate
    FROM customer_segments
    GROUP BY contract_type, payment_method, tenure_bucket
    ORDER BY contract_type, avg_churn_rate DESC;
    """

    result = db.execute(text(raw_sql))
    rows = result.fetchall()

    detailed_table = []
    by_contract_map = {}
    by_tenure_map = {}
    by_payment_map = {}

    for r in rows:
        c_type = r[0]
        p_method = r[1]
        t_bucket = r[2]
        tot = int(r[3])
        churners = int(r[4])
        rate = float(r[5])
        contract_avg = float(r[6])

        detailed_table.append(ChurnSummaryRow(
            contract_type=c_type,
            payment_method=p_method,
            tenure_bucket=t_bucket,
            total_customers=tot,
            predicted_churners=churners,
            avg_churn_rate=rate,
            contract_avg_churn_rate=contract_avg,
        ))

        # Contract aggregation
        if c_type not in by_contract_map:
            by_contract_map[c_type] = {"contract_type": c_type, "total": 0, "churners": 0, "avg_rate": contract_avg}
        by_contract_map[c_type]["total"] += tot
        by_contract_map[c_type]["churners"] += churners

        # Tenure aggregation
        if t_bucket not in by_tenure_map:
            by_tenure_map[t_bucket] = {"tenure_bucket": t_bucket, "total": 0, "churners": 0}
        by_tenure_map[t_bucket]["total"] += tot
        by_tenure_map[t_bucket]["churners"] += churners

        # Payment aggregation
        if p_method not in by_payment_map:
            by_payment_map[p_method] = {"payment_method": p_method, "total": 0, "churners": 0}
        by_payment_map[p_method]["total"] += tot
        by_payment_map[p_method]["churners"] += churners

    # Compute aggregate percentages
    by_contract = [
        {
            "contract_type": k,
            "total_customers": v["total"],
            "predicted_churners": v["churners"],
            "churn_rate": round(v["avg_rate"], 2),
        }
        for k, v in by_contract_map.items()
    ]

    by_tenure = [
        {
            "tenure_bucket": k,
            "total_customers": v["total"],
            "predicted_churners": v["churners"],
            "churn_rate": round((v["churners"] / v["total"]) * 100, 2) if v["total"] > 0 else 0.0,
        }
        for k, v in by_tenure_map.items()
    ]
    # Sort tenure buckets chronologically
    tenure_order = {"0-12m": 1, "12-24m": 2, "24m+": 3}
    by_tenure = sorted(by_tenure, key=lambda x: tenure_order.get(x["tenure_bucket"], 99))

    by_payment = [
        {
            "payment_method": k,
            "total_customers": v["total"],
            "predicted_churners": v["churners"],
            "churn_rate": round((v["churners"] / v["total"]) * 100, 2) if v["total"] > 0 else 0.0,
        }
        for k, v in by_payment_map.items()
    ]
    by_payment = sorted(by_payment, key=lambda x: x["churn_rate"], reverse=True)

    return ChurnSummaryResponse(
        by_contract=by_contract,
        by_tenure=by_tenure,
        by_payment=by_payment,
        detailed_table=detailed_table,
        sql_query_used=raw_sql.strip(),
    )


@router.get("/at-risk", response_model=List[CustomerSummary])
def get_at_risk_customers(
    threshold: float = Query(0.60, ge=0.0, le=1.0, description="Minimum churn probability threshold"),
    limit: int = Query(50, ge=1, le=500, description="Maximum number of at-risk customers to return"),
    db: Session = Depends(get_db),
):
    """Returns top at-risk customers with churn probability above threshold, sorted descending."""
    customers = (
        db.query(Customer)
        .filter(Customer.churn_predicted_probability >= threshold)
        .order_by(Customer.churn_predicted_probability.desc())
        .limit(limit)
        .all()
    )
    return [CustomerSummary.from_orm(c) for c in customers]


@router.get("/drivers", response_model=ChurnDriversResponse)
def get_churn_drivers():
    """Returns global feature importances and directional churn drivers."""
    if not os.path.exists(FEATURE_IMPORTANCES_PATH):
        raise HTTPException(status_code=404, detail="Feature importances not yet computed. Run ML training.")

    with open(FEATURE_IMPORTANCES_PATH, "r") as f:
        data = json.load(f)
    return ChurnDriversResponse(**data)


@router.get("/model-metrics", response_model=ModelMetricsResponse)
def get_model_metrics():
    """Returns benchmark comparison metrics between Logistic Regression, SMOTE, and XGBoost."""
    if not os.path.exists(METRICS_PATH):
        raise HTTPException(status_code=404, detail="Model metrics not yet computed. Run ML training.")

    with open(METRICS_PATH, "r") as f:
        data = json.load(f)
    return ModelMetricsResponse(**data)
