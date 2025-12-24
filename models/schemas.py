"""
Pydantic models for API validation
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import date, datetime
from enum import Enum

# ============ ENUMS ============

class ContextType(str, Enum):
    PRICE_CHANGE = "price_change"
    DEMAND_SPIKE = "demand_spike"
    DEMAND_DROP = "demand_drop"
    SEASONAL = "seasonal"
    EXTERNAL_EVENT = "external_event"
    PROMOTION = "promotion"
    SUPPLY_ISSUE = "supply_issue"
    COMPETITION = "competition"
    NEW_PRODUCT = "new_product"
    MARKET_EXPANSION = "market_expansion"

# ============ SALES MODELS ============

class SalesRecord(BaseModel):
    id: Optional[int] = None
    sale_date: date
    product_id: Optional[int] = None
    product_name: Optional[str] = None
    quantity: int = 1
    unit_price: Optional[float] = None
    total_amount: float
    region: Optional[str] = None

class SalesImport(BaseModel):
    """For importing sales data"""
    date: str
    amount: float
    product: Optional[str] = None
    region: Optional[str] = None

class MonthlySales(BaseModel):
    month: str
    total_sales: float
    total_quantity: int
    avg_price: float
    transaction_count: int

class HistoricalResponse(BaseModel):
    data: List[MonthlySales]
    summary: Dict[str, Any]

# ============ CONTEXT MODELS ============

class ContextBase(BaseModel):
    start_date: date
    end_date: date
    context_type: ContextType
    description: str
    impact_percentage: float = Field(..., ge=-100, le=200)
    affected_products: Optional[List[int]] = None
    affected_regions: Optional[List[str]] = None

class ContextCreate(ContextBase):
    pass

class ContextUpdate(BaseModel):
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    context_type: Optional[ContextType] = None
    description: Optional[str] = None
    impact_percentage: Optional[float] = Field(None, ge=-100, le=200)
    affected_products: Optional[List[int]] = None
    affected_regions: Optional[List[str]] = None

class ContextResponse(ContextBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# ============ FORECAST MODELS ============

class MonthlyForecast(BaseModel):
    average: float
    median: float
    std_dev: float
    confidence_low: float
    confidence_high: float
    min: float
    max: float
    sample_count: int
    trend_adjusted: float
    yoy_growth_rate: float
    context_applied: Optional[str] = None
    adjustment_reason: Optional[str] = None

class ForecastResponse(BaseModel):
    target_year: int
    forecast_type: str
    annual_total: float
    monthly_forecast: Dict[str, MonthlyForecast]
    generated_at: datetime

class SummaryStats(BaseModel):
    current_year: int
    ytd_sales: float
    projected_annual: float
    yoy_change: float
    best_month: Dict[str, Any]
    worst_month: Dict[str, Any]
    active_contexts: int

# ============ FILTER MODELS ============

class ProductFilter(BaseModel):
    id: int
    name: str
    category: Optional[str] = None

class RegionFilter(BaseModel):
    id: int
    name: str
    country: str

class YearFilter(BaseModel):
    year: int
    has_data: bool

# ============ IMPORT MODELS ============

class ImportResult(BaseModel):
    success: bool
    records_imported: int
    errors: List[str] = []
    message: str

class CSVImportRequest(BaseModel):
    data: List[SalesImport]

# ============ CHART DATA MODELS ============

class ChartDataPoint(BaseModel):
    month: str
    monthNum: int
    average: float
    low: float
    high: float
    hasContext: bool
    contextNote: Optional[str] = None

class BarChartDataPoint(BaseModel):
    month: str
    value: float

class ChartResponse(BaseModel):
    labels: List[str]
    datasets: List[Dict[str, Any]]
