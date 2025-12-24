"""
Sales Forecast Agent - Backend API
FastAPI application for sales forecasting without ML
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from api import forecast, sales, contexts, filters, import_data
from database.connection import init_db, close_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    await init_db()
    yield
    await close_db()

app = FastAPI(
    title="Sales Forecast Agent API",
    description="Statistical sales forecasting with context-aware predictions",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(forecast.router, prefix="/api/forecast", tags=["Forecast"])
app.include_router(sales.router, prefix="/api/sales", tags=["Sales"])
app.include_router(contexts.router, prefix="/api/context", tags=["Context"])
app.include_router(filters.router, prefix="/api/filters", tags=["Filters"])
app.include_router(import_data.router, prefix="/api/import", tags=["Import"])

@app.get("/")
async def root():
    return {
        "message": "Sales Forecast Agent API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}
