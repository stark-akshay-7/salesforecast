"""
Sales data API endpoints
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from datetime import date

from database.connection import execute_query
from models.schemas import SalesRecord, MonthlySales, HistoricalResponse

router = APIRouter()

@router.get("/historical")
async def get_historical_sales(
    year: Optional[int] = Query(None, description="Filter by year"),
    product_id: Optional[int] = Query(None, description="Filter by product"),
    region: Optional[str] = Query(None, description="Filter by region"),
    years_back: int = Query(3, description="Number of years to retrieve")
):
    """
    Get historical sales data aggregated by month.
    
    - **year**: Specific year (optional)
    - **product_id**: Filter by product
    - **region**: Filter by region
    - **years_back**: How many years of data to retrieve
    """
    try:
        query = """
            SELECT 
                DATE_FORMAT(sale_date, '%Y-%m') as month,
                SUM(total_amount) as total_sales,
                SUM(quantity) as total_quantity,
                AVG(unit_price) as avg_price,
                COUNT(*) as transaction_count
            FROM sales_records
            WHERE 1=1
        """
        params = []
        
        if year:
            query += " AND YEAR(sale_date) = %s"
            params.append(year)
        else:
            query += " AND sale_date >= DATE_SUB(CURDATE(), INTERVAL %s YEAR)"
            params.append(years_back)
        
        if product_id:
            query += " AND product_id = %s"
            params.append(product_id)
        
        if region:
            query += " AND region = %s"
            params.append(region)
        
        query += " GROUP BY DATE_FORMAT(sale_date, '%Y-%m') ORDER BY month"
        
        result = await execute_query(query, tuple(params))
        
        # Format response
        data = []
        for row in result:
            data.append({
                "month": row['month'],
                "total_sales": float(row['total_sales'] or 0),
                "total_quantity": int(row['total_quantity'] or 0),
                "avg_price": float(row['avg_price'] or 0),
                "transaction_count": int(row['transaction_count'] or 0)
            })
        
        # Calculate summary
        total_records = len(data)
        date_range = {
            "from": data[0]['month'] if data else None,
            "to": data[-1]['month'] if data else None
        }
        
        return {
            "data": data,
            "summary": {
                "total_records": total_records,
                "date_range": date_range
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/monthly/{year}/{month}")
async def get_monthly_breakdown(
    year: int,
    month: int,
    product_id: Optional[int] = None,
    region: Optional[str] = None
):
    """
    Get detailed breakdown for a specific month.
    """
    try:
        query = """
            SELECT 
                sale_date,
                product_name,
                region,
                SUM(quantity) as quantity,
                SUM(total_amount) as total_amount
            FROM sales_records
            WHERE YEAR(sale_date) = %s AND MONTH(sale_date) = %s
        """
        params = [year, month]
        
        if product_id:
            query += " AND product_id = %s"
            params.append(product_id)
        if region:
            query += " AND region = %s"
            params.append(region)
        
        query += " GROUP BY sale_date, product_name, region ORDER BY sale_date"
        
        result = await execute_query(query, tuple(params))
        
        return {
            "year": year,
            "month": month,
            "data": [
                {
                    "date": str(row['sale_date']),
                    "product": row['product_name'],
                    "region": row['region'],
                    "quantity": int(row['quantity'] or 0),
                    "amount": float(row['total_amount'] or 0)
                }
                for row in result
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/summary/{year}")
async def get_yearly_summary(year: int):
    """
    Get summary statistics for a specific year.
    """
    try:
        # Total sales
        total_query = """
            SELECT 
                COALESCE(SUM(total_amount), 0) as total_sales,
                COALESCE(SUM(quantity), 0) as total_quantity,
                COUNT(*) as total_transactions
            FROM sales_records
            WHERE YEAR(sale_date) = %s
        """
        total_result = await execute_query(total_query, (year,))
        
        # Monthly breakdown
        monthly_query = """
            SELECT 
                MONTH(sale_date) as month,
                SUM(total_amount) as sales
            FROM sales_records
            WHERE YEAR(sale_date) = %s
            GROUP BY MONTH(sale_date)
            ORDER BY sales DESC
        """
        monthly_result = await execute_query(monthly_query, (year,))
        
        # Calculate average monthly
        total = float(total_result[0]['total_sales'] or 0)
        avg_monthly = total / 12 if total > 0 else 0
        
        # Best and worst months
        best_month = None
        worst_month = None
        if monthly_result:
            best = monthly_result[0]
            worst = monthly_result[-1]
            best_month = {
                "month": int(best['month']),
                "sales": float(best['sales'])
            }
            worst_month = {
                "month": int(worst['month']),
                "sales": float(worst['sales'])
            }
        
        return {
            "year": year,
            "total_sales": total,
            "total_quantity": int(total_result[0]['total_quantity'] or 0),
            "total_transactions": int(total_result[0]['total_transactions'] or 0),
            "average_monthly": avg_monthly,
            "best_month": best_month,
            "worst_month": worst_month
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/raw")
async def get_raw_sales(
    limit: int = Query(100, le=1000),
    offset: int = Query(0),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    """
    Get raw sales records with pagination.
    """
    try:
        query = """
            SELECT * FROM sales_records
            WHERE 1=1
        """
        params = []
        
        if start_date:
            query += " AND sale_date >= %s"
            params.append(start_date)
        if end_date:
            query += " AND sale_date <= %s"
            params.append(end_date)
        
        query += " ORDER BY sale_date DESC LIMIT %s OFFSET %s"
        params.extend([limit, offset])
        
        result = await execute_query(query, tuple(params))
        
        # Get total count
        count_query = "SELECT COUNT(*) as total FROM sales_records"
        count_result = await execute_query(count_query)
        total = count_result[0]['total'] if count_result else 0
        
        return {
            "data": result,
            "pagination": {
                "limit": limit,
                "offset": offset,
                "total": total
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
