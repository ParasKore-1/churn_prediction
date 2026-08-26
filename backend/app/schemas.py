from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


# --- CUSTOMER SCHEMAS ---

class CustomerBase(BaseModel):
    customer_id: str
    gender: Optional[str] = "Female"
    senior_citizen: Optional[int] = 0
    partner: Optional[str] = "No"
    dependents: Optional[str] = "No"
    tenure: int = Field(ge=0, default=1)
    phone_service: Optional[str] = "Yes"
    multiple_lines: Optional[str] = "No"
    internet_service: Optional[str] = "Fiber optic"
    online_security: Optional[str] = "No"
    online_backup: Optional[str] = "No"
    device_protection: Optional[str] = "No"
    tech_support: Optional[str] = "No"
    streaming_tv: Optional[str] = "No"
    streaming_movies: Optional[str] = "No"
    contract_type: Optional[str] = "Month-to-month"
    paperless_billing: Optional[str] = "Yes"
    payment_method: Optional[str] = "Electronic check"
    monthly_charges: float = Field(ge=0, default=70.0)
    total_charges: float = Field(ge=0, default=70.0)
    churn_actual: Optional[str] = None
    churn_predicted_probability: float = 0.0
    churn_risk_label: str = "Low"

    class Config:
        from_attributes = True


class CustomerSummary(BaseModel):
    customer_id: str
    tenure: int
    monthly_charges: float
    total_charges: float
    contract_type: Optional[str]
    internet_service: Optional[str]
    payment_method: Optional[str]
    churn_actual: Optional[str]
    churn_predicted_probability: float
    churn_risk_label: str

    class Config:
        from_attributes = True


class CustomerListResponse(BaseModel):
    total: int
    page: int
    limit: int
    total_pages: int
    customers: List[CustomerSummary]


class RiskFactor(BaseModel):
    factor: str
    impact: str  # 'High', 'Medium', 'Low'
    direction: str  # 'Increases Risk' or 'Decreases Risk'
    description: str


class CustomerDetailResponse(CustomerBase):
    top_risk_factors: List[RiskFactor] = []
    retention_recommendations: List[str] = []


# --- PREDICTION SCHEMAS ---

class PredictionInput(BaseModel):
    gender: Optional[str] = "Female"
    senior_citizen: Optional[int] = 0
    partner: Optional[str] = "No"
    dependents: Optional[str] = "No"
    tenure: int = Field(ge=0, default=6)
    phone_service: Optional[str] = "Yes"
    multiple_lines: Optional[str] = "No"
    internet_service: Optional[str] = "Fiber optic"
    online_security: Optional[str] = "No"
    online_backup: Optional[str] = "No"
    device_protection: Optional[str] = "No"
    tech_support: Optional[str] = "No"
    streaming_tv: Optional[str] = "No"
    streaming_movies: Optional[str] = "No"
    contract_type: Optional[str] = "Month-to-month"
    paperless_billing: Optional[str] = "Yes"
    payment_method: Optional[str] = "Electronic check"
    monthly_charges: float = Field(ge=0, default=85.0)
    total_charges: Optional[float] = None


class PredictionResponse(BaseModel):
    churn_predicted_probability: float
    churn_risk_label: str  # 'High', 'Medium', 'Low'
    prediction_binary: int  # 1 or 0
    confidence_score: float
    contributing_factors: List[RiskFactor] = []
    recommended_retention_actions: List[str] = []


# --- ANALYTICS SCHEMAS ---

class ChurnSummaryRow(BaseModel):
    contract_type: str
    payment_method: str
    tenure_bucket: str
    total_customers: int
    predicted_churners: int
    avg_churn_rate: float
    contract_avg_churn_rate: float


class ChurnSummaryResponse(BaseModel):
    by_contract: List[Dict[str, Any]]
    by_tenure: List[Dict[str, Any]]
    by_payment: List[Dict[str, Any]]
    detailed_table: List[ChurnSummaryRow]
    sql_query_used: str


class OverviewMetrics(BaseModel):
    total_customers: int
    predicted_churn_rate: float
    actual_churn_rate: float
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int
    monthly_revenue_at_risk: float
    total_monthly_revenue: float


class ChurnDriverItem(BaseModel):
    feature: str
    display_name: str
    importance: float
    lr_coefficient: float
    direction: str
    impact: str


class ChurnDriversResponse(BaseModel):
    drivers: List[ChurnDriverItem]
    top_drivers: List[ChurnDriverItem]


class ModelMetricsResponse(BaseModel):
    best_model: str
    models: Dict[str, Any]
    imbalance_info: Dict[str, Any]
