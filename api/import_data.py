"""
Data import API endpoints
For importing sales data from CSV/JSON
"""

from fastapi import APIRouter, HTTPException, UploadFile, File
from typing import List
import json
import csv
from io import StringIO
from datetime import datetime

from database.connection import execute_query, execute_many
from models.schemas import SalesImport, ImportResult

router = APIRouter()

@router.post("/json", response_model=ImportResult)
async def import_json(data: List[SalesImport]):
    """
    Import sales data from JSON array.
    
    Expected format:
    ```json
    [
        {"date": "2024-01-15", "amount": 150000, "product": "Product A", "region": "North"},
        {"date": "2024-01-16", "amount": 175000, "product": "Product B", "region": "South"}
    ]
    ```
    """
    try:
        if not data:
            return ImportResult(
                success=False,
                records_imported=0,
                errors=["No data provided"],
                message="Import failed: No data"
            )
        
        # Prepare insert query
        query = """
            INSERT INTO sales_records 
            (sale_date, total_amount, product_name, region, quantity, unit_price)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        
        records = []
        errors = []
        
        for idx, item in enumerate(data):
            try:
                # Parse date
                sale_date = datetime.strptime(item.date, "%Y-%m-%d").date()
                
                records.append((
                    sale_date,
                    item.amount,
                    item.product,
                    item.region,
                    1,  # Default quantity
                    item.amount  # Default unit price = total
                ))
            except Exception as e:
                errors.append(f"Row {idx + 1}: {str(e)}")
        
        if records:
            count = await execute_many(query, records)
            
            return ImportResult(
                success=True,
                records_imported=count,
                errors=errors,
                message=f"Successfully imported {count} records"
            )
        else:
            return ImportResult(
                success=False,
                records_imported=0,
                errors=errors,
                message="No valid records to import"
            )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/csv", response_model=ImportResult)
async def import_csv(file: UploadFile = File(...)):
    """
    Import sales data from CSV file.
    
    Expected columns: date, amount, product (optional), region (optional)
    """
    try:
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail="File must be a CSV")
        
        content = await file.read()
        text = content.decode('utf-8')
        
        reader = csv.DictReader(StringIO(text))
        
        query = """
            INSERT INTO sales_records 
            (sale_date, total_amount, product_name, region, quantity, unit_price)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        
        records = []
        errors = []
        
        for idx, row in enumerate(reader):
            try:
                # Try different date column names
                date_str = row.get('date') or row.get('Date') or row.get('sale_date')
                if not date_str:
                    errors.append(f"Row {idx + 1}: Missing date")
                    continue
                
                # Try different amount column names
                amount_str = row.get('amount') or row.get('Amount') or row.get('sales') or row.get('Sales') or row.get('total_amount')
                if not amount_str:
                    errors.append(f"Row {idx + 1}: Missing amount")
                    continue
                
                sale_date = datetime.strptime(date_str.strip(), "%Y-%m-%d").date()
                amount = float(amount_str.strip().replace(',', ''))
                
                product = row.get('product') or row.get('Product') or row.get('product_name')
                region = row.get('region') or row.get('Region')
                quantity = int(row.get('quantity') or row.get('Quantity') or 1)
                
                records.append((
                    sale_date,
                    amount,
                    product,
                    region,
                    quantity,
                    amount / quantity if quantity > 0 else amount
                ))
            except Exception as e:
                errors.append(f"Row {idx + 1}: {str(e)}")
        
        if records:
            count = await execute_many(query, records)
            
            return ImportResult(
                success=True,
                records_imported=count,
                errors=errors[:10],  # Limit errors shown
                message=f"Successfully imported {count} records from {file.filename}"
            )
        else:
            return ImportResult(
                success=False,
                records_imported=0,
                errors=errors[:10],
                message="No valid records to import"
            )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/bulk")
async def bulk_import(
    records: List[dict]
):
    """
    Bulk import with flexible schema.
    Accepts any array of objects with date and amount fields.
    """
    try:
        query = """
            INSERT INTO sales_records 
            (sale_date, total_amount, product_id, product_name, region, quantity, unit_price)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        
        prepared = []
        errors = []
        
        for idx, record in enumerate(records):
            try:
                # Extract date (try multiple field names)
                date_val = record.get('date') or record.get('sale_date') or record.get('Date')
                if isinstance(date_val, str):
                    # Try multiple date formats
                    for fmt in ["%Y-%m-%d", "%d-%m-%Y", "%m/%d/%Y", "%Y/%m/%d"]:
                        try:
                            date_val = datetime.strptime(date_val, fmt).date()
                            break
                        except:
                            continue
                
                # Extract amount
                amount = float(record.get('amount') or record.get('total_amount') or record.get('sales') or 0)
                
                # Extract optional fields
                product_id = record.get('product_id')
                product_name = record.get('product') or record.get('product_name')
                region = record.get('region')
                quantity = int(record.get('quantity') or 1)
                unit_price = float(record.get('unit_price') or amount)
                
                prepared.append((
                    date_val,
                    amount,
                    product_id,
                    product_name,
                    region,
                    quantity,
                    unit_price
                ))
            except Exception as e:
                errors.append(f"Record {idx}: {str(e)}")
        
        if prepared:
            count = await execute_many(query, prepared)
            return {
                "success": True,
                "imported": count,
                "errors": errors[:20],
                "message": f"Imported {count} of {len(records)} records"
            }
        
        return {
            "success": False,
            "imported": 0,
            "errors": errors[:20],
            "message": "No records imported"
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/clear")
async def clear_sales_data(confirm: bool = False):
    """
    Clear all sales data. Requires confirmation.
    """
    if not confirm:
        raise HTTPException(
            status_code=400, 
            detail="Please set confirm=true to delete all sales data"
        )
    
    try:
        await execute_query("DELETE FROM sales_records", fetch=False)
        return {"message": "All sales data cleared", "success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/sample-data")
async def generate_sample_data():
    """
    Generate sample sales data for testing.
    Creates 3 years of realistic sales data.
    """
    try:
        import random
        from datetime import timedelta
        
        # Clear existing data first
        await execute_query("DELETE FROM sales_records", fetch=False)
        await execute_query("DELETE FROM sales_context", fetch=False)
        
        # Products
        products = [
            (1, "Product A"),
            (2, "Product B"),
            (3, "Product C"),
            (4, "Product D"),
            (5, "Product E")
        ]
        
        # Regions
        regions = ["Tamil Nadu", "Karnataka", "Kerala", "Andhra Pradesh", "Maharashtra"]
        
        # Seasonal factors (index 0 = January)
        seasonal_factors = [0.85, 0.80, 0.95, 0.90, 1.0, 0.75, 0.85, 1.15, 1.05, 1.25, 1.40, 1.30]
        
        # Generate 3 years of data
        base_date = datetime(2022, 1, 1)
        records = []
        
        for year_offset in range(3):
            yearly_growth = 1 + (year_offset * 0.08)  # 8% YoY growth
            
            for month in range(12):
                month_date = base_date.replace(year=base_date.year + year_offset, month=month + 1)
                seasonal = seasonal_factors[month]
                
                # Generate 30-50 transactions per month
                num_transactions = random.randint(30, 50)
                
                for _ in range(num_transactions):
                    product_id, product_name = random.choice(products)
                    region = random.choice(regions)
                    
                    # Base amount with seasonal and growth adjustment
                    base_amount = random.uniform(15000, 45000)
                    amount = base_amount * seasonal * yearly_growth
                    
                    # Random day in month
                    day = random.randint(1, 28)
                    sale_date = month_date.replace(day=day)
                    
                    quantity = random.randint(1, 5)
                    
                    records.append((
                        sale_date,
                        round(amount, 2),
                        product_id,
                        product_name,
                        region,
                        quantity,
                        round(amount / quantity, 2)
                    ))
        
        # Insert sales records
        query = """
            INSERT INTO sales_records 
            (sale_date, total_amount, product_id, product_name, region, quantity, unit_price)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        await execute_many(query, records)
        
        # Create sample contexts
        contexts = [
            ("2025-01-10", "2025-01-20", "seasonal", "Pongal festival - historically 15-20% increase in sales", 18.5, "[1, 5, 12]", '["Tamil Nadu", "Karnataka"]'),
            ("2025-02-01", "2025-02-28", "price_change", "Raw material cost increase passed to customers", -8.0, "[1, 2, 3, 4, 5]", '["All"]'),
            ("2025-05-01", "2025-05-31", "promotion", "Summer mega sale - 20% discount on select items", 25.0, "[3, 7, 9]", '["All"]'),
            ("2025-08-10", "2025-08-18", "seasonal", "Independence Day special offers", 15.5, "[1, 5, 8, 12]", '["All"]'),
            ("2025-10-20", "2025-11-05", "seasonal", "Diwali festival - peak sales period", 30.0, "[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]", '["All"]'),
        ]
        
        context_query = """
            INSERT INTO sales_context 
            (start_date, end_date, context_type, description, impact_percentage, affected_products, affected_regions)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        await execute_many(context_query, contexts)
        
        return {
            "success": True,
            "message": f"Generated {len(records)} sales records and {len(contexts)} context annotations",
            "records_created": len(records),
            "contexts_created": len(contexts)
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
