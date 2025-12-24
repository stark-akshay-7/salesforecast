"""
Filter options API endpoints
"""

from fastapi import APIRouter, HTTPException

from database.connection import execute_query

router = APIRouter()

@router.get("/products")
async def get_products():
    """
    Get list of available products for filtering.
    """
    try:
        # First try from products table
        query = "SELECT id, name, category FROM products WHERE is_active = TRUE ORDER BY name"
        result = await execute_query(query)
        
        if result:
            return [
                {
                    "id": row['id'],
                    "name": row['name'],
                    "category": row.get('category')
                }
                for row in result
            ]
        
        # Fallback: get unique products from sales_records
        fallback_query = """
            SELECT DISTINCT 
                COALESCE(product_id, 0) as id,
                COALESCE(product_name, 'Unknown') as name
            FROM sales_records
            WHERE product_name IS NOT NULL
            ORDER BY name
        """
        result = await execute_query(fallback_query)
        
        return [
            {
                "id": row['id'],
                "name": row['name'],
                "category": None
            }
            for row in result
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/regions")
async def get_regions():
    """
    Get list of available regions for filtering.
    """
    try:
        # First try from regions table
        query = "SELECT id, name, country FROM regions WHERE is_active = TRUE ORDER BY name"
        result = await execute_query(query)
        
        if result:
            return [
                {
                    "id": row['id'],
                    "name": row['name'],
                    "country": row.get('country', 'India')
                }
                for row in result
            ]
        
        # Fallback: get unique regions from sales_records
        fallback_query = """
            SELECT DISTINCT region as name
            FROM sales_records
            WHERE region IS NOT NULL
            ORDER BY region
        """
        result = await execute_query(fallback_query)
        
        return [
            {
                "id": idx + 1,
                "name": row['name'],
                "country": "India"
            }
            for idx, row in enumerate(result)
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/years")
async def get_years():
    """
    Get list of years that have sales data.
    """
    try:
        query = """
            SELECT DISTINCT YEAR(sale_date) as year
            FROM sales_records
            ORDER BY year DESC
        """
        result = await execute_query(query)
        
        if result:
            return [
                {
                    "year": row['year'],
                    "has_data": True
                }
                for row in result
            ]
        
        # Return current and next year if no data
        from datetime import datetime
        current_year = datetime.now().year
        return [
            {"year": current_year + 1, "has_data": False},
            {"year": current_year, "has_data": False},
            {"year": current_year - 1, "has_data": False}
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/date-range")
async def get_date_range():
    """
    Get the date range of available sales data.
    """
    try:
        query = """
            SELECT 
                MIN(sale_date) as min_date,
                MAX(sale_date) as max_date,
                COUNT(*) as total_records
            FROM sales_records
        """
        result = await execute_query(query)
        
        if result and result[0]['min_date']:
            return {
                "min_date": str(result[0]['min_date']),
                "max_date": str(result[0]['max_date']),
                "total_records": result[0]['total_records']
            }
        
        return {
            "min_date": None,
            "max_date": None,
            "total_records": 0
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/all")
async def get_all_filters():
    """
    Get all filter options in a single request.
    """
    try:
        products = await get_products()
        regions = await get_regions()
        years = await get_years()
        date_range = await get_date_range()
        
        return {
            "products": products,
            "regions": regions,
            "years": years,
            "date_range": date_range
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
