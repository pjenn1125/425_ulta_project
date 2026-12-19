# Author: Chandler Harris
# Date: 10/20/2026
# File: services.py
# Description: Contains the functions used to retrieve order records from the database.
from sqlalchemy import desc, asc, func
from sqlmodel import Session, select
from .models import Order


#Retrieve orders with pagination and sorting
def get_all_orders(
    session: Session,
    limit: int = 10,
    offset: int = 0,
    sort: str = "order_id"
):
    statement = select(Order)

    #Count the total number of orders
    count_statement = select(func.count()).select_from(Order)
    total = session.exec(count_statement).one()


    sort_options = {
        "order_id": Order.order_id,
        "customer_id": Order.customer_id,
        "order_date": Order.order_date,
        "status": Order.status
    }

    #Check for descending order
    if sort.startswith("-"):
        sort_field = sort[1:]
        descending = True
    else:
        sort_field = sort
        descending = False

    if sort_field not in sort_options:
        sort_field = "order_id"

    #Apply sorting
    if descending:
        statement = statement.order_by(sort_options[sort_field].desc())
    else:
        statement = statement.order_by(sort_options[sort_field].asc())

    # Apply pagination
    statement = statement.offset(offset).limit(limit)

    orders = session.exec(statement).all()

    return {
        "items": orders,
        "total": total,
        "limit": limit,
        "offset": offset
    }


#Retrieve one order by ID
def get_order_by_id(session: Session, order_id: int) -> Order | None:
    statement = select(Order).where(
        Order.order_id == order_id
    )

    order = session.exec(statement).first()

    if order is None:
        return None

    return order