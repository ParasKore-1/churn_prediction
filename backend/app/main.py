from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .db import engine, Base
from .seed import seed_database
from .routers import customers_router, predict_router, analytics_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure database schema is initialized and seeded
    Base.metadata.create_all(bind=engine)
    try:
        seed_database(force=False)
    except Exception as e:
        print(f"Startup DB seed check: {e}")
    yield
    # Shutdown logic if needed


app = FastAPI(
    title="Customer Churn Prediction & Retention API",
    description="Enterprise Machine Learning & SQL Analytics Backend for Churn Risk Identification & Customer Retention",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware for React Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(customers_router)
app.include_router(predict_router)
app.include_router(analytics_router)


@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "service": "churn-prediction-api",
        "version": "1.0.0",
    }


@app.get("/", tags=["System"])
def root():
    return {
        "message": "Customer Churn Prediction & Retention API is running",
        "docs_url": "/docs",
        "health_check": "/health",
        "endpoints": {
            "customers": "/customers",
            "predict": "/predict",
            "analytics_overview": "/analytics/overview",
            "analytics_churn_summary": "/analytics/churn-summary",
            "analytics_at_risk": "/analytics/at-risk",
            "analytics_drivers": "/analytics/drivers",
            "analytics_model_metrics": "/analytics/model-metrics",
        },
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
