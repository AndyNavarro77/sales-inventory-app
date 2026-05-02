from fastapi import APIRouter, HTTPException, Query
from services.analytics_service import (
    get_summary,
    get_sales_trends,
    get_top_products,
    get_sales_by_category,
    get_stock_forecast,
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/summary")
def summary():
    try:
        return get_summary()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/trends")
def trends(days: int = Query(default=30, ge=7, le=90)):
    try:
        return get_sales_trends(days)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/top-products")
def top_products(limit: int = Query(default=5, ge=1, le=20)):
    try:
        return get_top_products(limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/sales-by-category")
def sales_by_category():
    try:
        return get_sales_by_category()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stock-forecast")
def stock_forecast():
    try:
        return get_stock_forecast()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))