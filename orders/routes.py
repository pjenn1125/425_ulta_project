# Author: Chandler Harris
# Date: 10/20/2026
# File: routes.py
# Description: Defines the order API endpoints for retrieving orders and their related items.

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select
# from api.dependencies import get_current_user  # Temporarily disabled for Lab 5.
from database import get_session
from .schemas import OrderRead
from .services import get_all_orders, get_order_by_id

router = APIRouter(
    prefix="/orders",
    tags=["Orders"],
    # Lab 5:temporarily disable authentication for the SPA's read endpoints.
    # dependencies=[Depends(get_current_user)],
)
print("UPDATED ORDERS ROUTER LOADED")
print("ORDERS ROUTES FILE:", __file__)

@router.get(
    "/",
    summary="Get orders with pagination and sorting"
)
def read_orders(
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    sort: str = Query(default="order_id"),
    session: Session = Depends(get_session)
):
    print("PAGINATED ORDERS FUNCTION CALLED", limit, offset, sort)

    return get_all_orders(session, limit, offset, sort)


@router.get(
    "/{order_id}",
    response_model=OrderRead,
    summary="Get an order by ID"
)
def read_order(
    order_id: int,
    session: Session = Depends(get_session)
):
    order = get_order_by_id(session, order_id)

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order
#end point

from order_items.models import OrderItem
from order_items.schemas import OrderItemRead


@router.get("/{order_id}/items", response_model=list[OrderItemRead], summary="Get items for an order")
def get_order_items(
    order_id: int,
    session: Session = Depends(get_session)
):
    order_items = session.exec(
        select(OrderItem).where(OrderItem.order_id == order_id)
    ).all()

    return order_items