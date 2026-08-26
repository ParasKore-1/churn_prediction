from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc

from ..db import get_db
from ..models.customer import Customer
from ..schemas import CustomerListResponse, CustomerSummary, CustomerDetailResponse
from .predict import analyze_customer_risk_factors

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.get("", response_model=CustomerListResponse)
def list_customers(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(15, ge=1, le=100, description="Items per page"),
    risk_label: Optional[str] = Query(None, description="Filter by risk label (High, Medium, Low)"),
    contract_type: Optional[str] = Query(None, description="Filter by contract type"),
    internet_service: Optional[str] = Query(None, description="Filter by internet service"),
    search: Optional[str] = Query(None, description="Search by customer ID"),
    sort_by: str = Query("churn_predicted_probability", description="Column to sort by"),
    sort_order: str = Query("desc", description="Sort direction: 'asc' or 'desc'"),
    db: Session = Depends(get_db),
):
    """Retrieves paginated list of customers with dynamic filtering and sorting."""
    query = db.query(Customer)

    # Filters
    if risk_label and risk_label.lower() != "all":
        query = query.filter(Customer.churn_risk_label == risk_label.capitalize())

    if contract_type and contract_type.lower() != "all":
        query = query.filter(Customer.contract_type == contract_type)

    if internet_service and internet_service.lower() != "all":
        query = query.filter(Customer.internet_service == internet_service)

    if search:
        query = query.filter(Customer.customer_id.ilike(f"%{search.strip()}%"))

    total = query.count()

    # Sorting
    valid_sort_cols = {
        "churn_predicted_probability": Customer.churn_predicted_probability,
        "tenure": Customer.tenure,
        "monthly_charges": Customer.monthly_charges,
        "total_charges": Customer.total_charges,
        "customer_id": Customer.customer_id,
        "contract_type": Customer.contract_type,
    }
    sort_col = valid_sort_cols.get(sort_by, Customer.churn_predicted_probability)

    if sort_order.lower() == "asc":
        query = query.order_by(asc(sort_col))
    else:
        query = query.order_by(desc(sort_col))

    # Pagination
    offset = (page - 1) * limit
    customers = query.offset(offset).limit(limit).all()
    total_pages = (total + limit - 1) // limit if total > 0 else 1

    return CustomerListResponse(
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
        customers=[CustomerSummary.from_orm(c) for c in customers],
    )


@router.get("/{customer_id}", response_model=CustomerDetailResponse)
def get_customer_detail(customer_id: str, db: Session = Depends(get_db)):
    """Retrieves single customer profile along with individualized churn risk drivers and retention actions."""
    customer = db.query(Customer).filter(Customer.customer_id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail=f"Customer '{customer_id}' not found")

    customer_dict = customer.to_dict()
    factors, actions = analyze_customer_risk_factors(
        customer_dict, customer.churn_predicted_probability
    )

    response_data = CustomerDetailResponse.from_orm(customer)
    response_data.top_risk_factors = factors
    response_data.retention_recommendations = actions

    return response_data
