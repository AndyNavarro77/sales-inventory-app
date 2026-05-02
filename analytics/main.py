from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.analytics import router as analytics_router
from database import test_connection

app = FastAPI(
    title="Sales Inventory Analytics API",
    description="Analytics and ML microservice for Sales Inventory System",
    version="1.0.0"
)

# CORS — permite que el frontend React consuma esta API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analytics_router)

@app.get("/")
def root():
    db_ok = test_connection()
    return {
        "service": "Analytics API",
        "status": "running",
        "database": "connected" if db_ok else "error"
    }

@app.get("/health")
def health():
    return {"status": "ok"}