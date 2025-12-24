"""
Forecast API endpoints
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from datetime import datetime

from core.forecast_engine import forecast_engine
from models.schemas import ForecastResponse, SummaryStats

router = APIRouter()

@router.get("/{year}", response_model=ForecastResponse)
async def get_forecast(
    year: int,
    product_id: Optional[int] = Query(None, description="Filter by product ID"),
    region: Optional[str] = Query(None, description="Filter by region"),
    include_context: bool = Query(True, description="Include context adjustments")
):
    """
    Generate sales forecast for a specific year.
    
    - **year**: Target year for forecast
    - **product_id**: Optional product filter
    - **region**: Optional region filter
    - **include_context**: Whether to apply context adjustments (default: True)
    """
    try:
        forecast = await forecast_engine.generate_forecast(
            target_year=year,
            product_id=product_id,
            region=region,
            include_context=include_context
        )
        return forecast
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{year}/summary", response_model=SummaryStats)
async def get_summary(year: int):
    """
    Get summary statistics for dashboard display.
    
    Returns:
    - YTD sales
    - Projected annual total
    - YoY change percentage
    - Best/worst performing months
    - Active context count
    """
    try:
        stats = await forecast_engine.get_summary_stats(year)
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{year}/chart-data")
async def get_chart_data(
    year: int,
    chart_type: str = Query("line", enum=["line", "bar", "area"])
):
    """
    Get formatted chart data for frontend visualization.
    
    - **chart_type**: Type of chart (line, bar, area)
    """
    try:
        forecast = await forecast_engine.generate_forecast(year)
        monthly = forecast['monthly_forecast']
        
        months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        
        if chart_type == "line":
            return {
                "labels": months,
                "datasets": [
                    {
                        "label": "Forecasted Sales",
                        "data": [monthly.get(str(m), {}).get('average', 0) for m in range(1, 13)],
                        "borderColor": "#3b82f6",
                        "backgroundColor": "rgba(59, 130, 246, 0.1)"
                    },
                    {
                        "label": "Confidence Low",
                        "data": [monthly.get(str(m), {}).get('confidence_low', 0) for m in range(1, 13)],
                        "borderColor": "#94a3b8",
                        "borderDash": [5, 5]
                    },
                    {
                        "label": "Confidence High",
                        "data": [monthly.get(str(m), {}).get('confidence_high', 0) for m in range(1, 13)],
                        "borderColor": "#94a3b8",
                        "borderDash": [5, 5]
                    }
                ]
            }
        elif chart_type == "bar":
            return {
                "labels": months,
                "datasets": [
                    {
                        "label": "Forecasted Sales",
                        "data": [monthly.get(str(m), {}).get('average', 0) for m in range(1, 13)],
                        "backgroundColor": "#3b82f6"
                    }
                ]
            }
        else:  # area
            return {
                "labels": months,
                "datasets": [
                    {
                        "label": "Forecasted Sales",
                        "data": [monthly.get(str(m), {}).get('average', 0) for m in range(1, 13)],
                        "fill": True,
                        "backgroundColor": "rgba(59, 130, 246, 0.3)",
                        "borderColor": "#3b82f6"
                    }
                ]
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/compare")
async def compare_forecasts(years: list[int]):
    """
    Compare forecasts across multiple years.
    
    - **years**: List of years to compare
    """
    try:
        comparisons = {}
        for year in years:
            forecast = await forecast_engine.generate_forecast(year)
            comparisons[str(year)] = {
                "annual_total": forecast['annual_total'],
                "monthly": forecast['monthly_forecast']
            }
        return comparisons
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
