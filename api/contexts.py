"""
Context annotations API endpoints
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from datetime import date
import json

from database.connection import execute_query
from models.schemas import ContextCreate, ContextUpdate, ContextResponse, ContextType

router = APIRouter()

@router.get("")
async def get_all_contexts(
    context_type: Optional[ContextType] = Query(None, description="Filter by type"),
    start_date: Optional[date] = Query(None, description="Filter by start date"),
    end_date: Optional[date] = Query(None, description="Filter by end date"),
    active_only: bool = Query(False, description="Only show active contexts")
):
    """
    Get all context annotations with optional filters.
    """
    try:
        query = "SELECT * FROM sales_context WHERE 1=1"
        params = []
        
        if context_type:
            query += " AND context_type = %s"
            params.append(context_type.value)
        
        if start_date:
            query += " AND start_date >= %s"
            params.append(start_date)
        
        if end_date:
            query += " AND end_date <= %s"
            params.append(end_date)
        
        if active_only:
            query += " AND end_date >= CURDATE()"
        
        query += " ORDER BY start_date DESC"
        
        result = await execute_query(query, tuple(params) if params else None)
        
        # Parse JSON fields
        contexts = []
        for row in result:
            ctx = dict(row)
            if ctx.get('affected_products'):
                ctx['affected_products'] = json.loads(ctx['affected_products']) if isinstance(ctx['affected_products'], str) else ctx['affected_products']
            if ctx.get('affected_regions'):
                ctx['affected_regions'] = json.loads(ctx['affected_regions']) if isinstance(ctx['affected_regions'], str) else ctx['affected_regions']
            ctx['impact_percentage'] = float(ctx['impact_percentage']) if ctx.get('impact_percentage') else 0
            contexts.append(ctx)
        
        return contexts
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{context_id}")
async def get_context(context_id: int):
    """
    Get a specific context by ID.
    """
    try:
        query = "SELECT * FROM sales_context WHERE id = %s"
        result = await execute_query(query, (context_id,))
        
        if not result:
            raise HTTPException(status_code=404, detail="Context not found")
        
        ctx = dict(result[0])
        if ctx.get('affected_products'):
            ctx['affected_products'] = json.loads(ctx['affected_products']) if isinstance(ctx['affected_products'], str) else ctx['affected_products']
        if ctx.get('affected_regions'):
            ctx['affected_regions'] = json.loads(ctx['affected_regions']) if isinstance(ctx['affected_regions'], str) else ctx['affected_regions']
        ctx['impact_percentage'] = float(ctx['impact_percentage']) if ctx.get('impact_percentage') else 0
        
        return ctx
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/period/{start}/{end}")
async def get_contexts_by_period(start: date, end: date):
    """
    Get contexts that overlap with a specific date range.
    """
    try:
        query = """
            SELECT * FROM sales_context
            WHERE (start_date BETWEEN %s AND %s)
               OR (end_date BETWEEN %s AND %s)
               OR (start_date <= %s AND end_date >= %s)
            ORDER BY start_date
        """
        result = await execute_query(query, (start, end, start, end, start, end))
        
        contexts = []
        for row in result:
            ctx = dict(row)
            if ctx.get('affected_products'):
                ctx['affected_products'] = json.loads(ctx['affected_products']) if isinstance(ctx['affected_products'], str) else ctx['affected_products']
            if ctx.get('affected_regions'):
                ctx['affected_regions'] = json.loads(ctx['affected_regions']) if isinstance(ctx['affected_regions'], str) else ctx['affected_regions']
            ctx['impact_percentage'] = float(ctx['impact_percentage']) if ctx.get('impact_percentage') else 0
            contexts.append(ctx)
        
        return contexts
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("")
async def create_context(context: ContextCreate):
    """
    Create a new context annotation.
    
    This is how you tell the agent "why" sales changed during a period.
    """
    try:
        query = """
            INSERT INTO sales_context 
            (start_date, end_date, context_type, description, 
             impact_percentage, affected_products, affected_regions)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        
        affected_products = json.dumps(context.affected_products) if context.affected_products else None
        affected_regions = json.dumps(context.affected_regions) if context.affected_regions else None
        
        params = (
            context.start_date,
            context.end_date,
            context.context_type.value,
            context.description,
            context.impact_percentage,
            affected_products,
            affected_regions
        )
        
        new_id = await execute_query(query, params, fetch=False)
        
        # Return the created context
        return await get_context(new_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{context_id}")
async def update_context(context_id: int, updates: ContextUpdate):
    """
    Update an existing context annotation.
    """
    try:
        # Build dynamic update query
        update_fields = []
        params = []
        
        if updates.start_date is not None:
            update_fields.append("start_date = %s")
            params.append(updates.start_date)
        
        if updates.end_date is not None:
            update_fields.append("end_date = %s")
            params.append(updates.end_date)
        
        if updates.context_type is not None:
            update_fields.append("context_type = %s")
            params.append(updates.context_type.value)
        
        if updates.description is not None:
            update_fields.append("description = %s")
            params.append(updates.description)
        
        if updates.impact_percentage is not None:
            update_fields.append("impact_percentage = %s")
            params.append(updates.impact_percentage)
        
        if updates.affected_products is not None:
            update_fields.append("affected_products = %s")
            params.append(json.dumps(updates.affected_products))
        
        if updates.affected_regions is not None:
            update_fields.append("affected_regions = %s")
            params.append(json.dumps(updates.affected_regions))
        
        if not update_fields:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        query = f"UPDATE sales_context SET {', '.join(update_fields)} WHERE id = %s"
        params.append(context_id)
        
        await execute_query(query, tuple(params), fetch=False)
        
        return await get_context(context_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{context_id}")
async def delete_context(context_id: int):
    """
    Delete a context annotation.
    """
    try:
        # Check if exists
        check = await execute_query("SELECT id FROM sales_context WHERE id = %s", (context_id,))
        if not check:
            raise HTTPException(status_code=404, detail="Context not found")
        
        await execute_query("DELETE FROM sales_context WHERE id = %s", (context_id,), fetch=False)
        
        return {"message": "Context deleted successfully", "id": context_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/types/list")
async def get_context_types():
    """
    Get list of available context types with their metadata.
    """
    return [
        {"value": "price_change", "label": "Price Change", "color": "#f59e0b", "icon": "TrendingUp"},
        {"value": "demand_spike", "label": "Demand Spike", "color": "#10b981", "icon": "ArrowUpCircle"},
        {"value": "demand_drop", "label": "Demand Drop", "color": "#ef4444", "icon": "ArrowDownCircle"},
        {"value": "seasonal", "label": "Seasonal", "color": "#8b5cf6", "icon": "Calendar"},
        {"value": "external_event", "label": "External Event", "color": "#6366f1", "icon": "Globe"},
        {"value": "promotion", "label": "Promotion", "color": "#ec4899", "icon": "Tag"},
        {"value": "supply_issue", "label": "Supply Issue", "color": "#f97316", "icon": "AlertTriangle"},
        {"value": "competition", "label": "Competition", "color": "#64748b", "icon": "Users"},
        {"value": "new_product", "label": "New Product", "color": "#06b6d4", "icon": "Package"},
        {"value": "market_expansion", "label": "Market Expansion", "color": "#84cc16", "icon": "MapPin"},
    ]
