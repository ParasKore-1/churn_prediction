from sqlalchemy import Column, String, Integer, Float
from ..db import Base


class Customer(Base):
    __tablename__ = "customers"

    customer_id = Column(String(50), primary_key=True, index=True)
    gender = Column(String(20), nullable=True)
    senior_citizen = Column(Integer, default=0)
    partner = Column(String(10), nullable=True)
    dependents = Column(String(10), nullable=True)
    tenure = Column(Integer, default=0, index=True)
    phone_service = Column(String(10), nullable=True)
    multiple_lines = Column(String(30), nullable=True)
    internet_service = Column(String(30), nullable=True, index=True)
    online_security = Column(String(30), nullable=True)
    online_backup = Column(String(30), nullable=True)
    device_protection = Column(String(30), nullable=True)
    tech_support = Column(String(30), nullable=True)
    streaming_tv = Column(String(30), nullable=True)
    streaming_movies = Column(String(30), nullable=True)
    contract_type = Column(String(50), nullable=True, index=True)
    paperless_billing = Column(String(10), nullable=True)
    payment_method = Column(String(50), nullable=True, index=True)
    monthly_charges = Column(Float, default=0.0)
    total_charges = Column(Float, default=0.0)

    # Churn outcome and predictions
    churn_actual = Column(String(10), nullable=True)  # 'Yes', 'No', or None
    churn_predicted_probability = Column(Float, default=0.0, index=True)
    churn_risk_label = Column(String(20), default="Low", index=True)  # 'High', 'Medium', 'Low'

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}
