from .customers import router as customers_router
from .predict import router as predict_router
from .analytics import router as analytics_router

__all__ = ["customers_router", "predict_router", "analytics_router"]
