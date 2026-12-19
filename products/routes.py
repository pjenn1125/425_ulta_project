# Author: Chandler Harris, Jennifer P.
# Date: 10/18/2026
# File: routes.py
# Description: Defines the product API endpoints for retrieving all products,
# pagination, sorting, and search functionality.

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session
from api.dependencies import EmployeeDep, ManagerDep, get_current_user
from database import get_session
from .schemas import ProductRead, ProductCreate, ProductUpdate
from .services import (get_all_products,
                       get_product_by_id,
                       create_product,
                       update_product,
                       delete_product)

# Member 2: Demonstrates router-level authentication protection (Jennifer P.).
router = APIRouter(
    prefix="/products",
    tags=["Products"],
    dependencies=[Depends(get_current_user)],
)

# Get all products with pagination, sorting, and search (Lab 3)
@router.get(
    "/",
    summary="Get products with pagination, sorting, and search"
)
def read_products(
    _current_user: EmployeeDep,
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    sort: str = Query(default="product_id"),
    q: str = Query(default=""),
    logic: Literal["and", "or"] = Query(default="or"),
    session: Session = Depends(get_session)
):
    return get_all_products(session, limit, offset, sort, q, logic)


#Lab 3: Pagination route
@router.get(
    "/paginate",
    summary="Paginate products"
)
def paginate_products(
    _current_user: EmployeeDep,
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    session: Session = Depends(get_session)
):
    return get_all_products(session, limit, offset)

#Lab 3: Search route
@router.get(
    "/search",
    summary="Search products"
)
def search_products(
    _current_user: EmployeeDep,
    q: str = Query(..., min_length=1),
    logic: Literal["and", "or"] = Query(default="or"),
    session: Session = Depends(get_session)
):
    return get_all_products(session, q=q, logic=logic)



# Search products (Lab 3 - Resource B)
@router.get(
    "/{product_id}",
    response_model=ProductRead,
    summary="Get a product by ID")

def read_product(
    product_id: int,
    session: Session = Depends(get_session)):

    product = get_product_by_id(session, product_id)

    #check if the product exists
    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found")

    return product

#create products
@router.post(
    "/",
    response_model=ProductRead,
    status_code=201,
    summary="Create a new product",
)

def create_product_route(
        product_data: ProductCreate,
        _current_user: ManagerDep,
        session: Session = Depends(get_session)):

        return create_product(session, product_data)

#update products
@router.put(
    "/{product_id}",
    response_model=ProductRead,
    summary="Update a product",
)

def update_product_route(
        product_id: int,
        product_data: ProductUpdate,
        _current_user: ManagerDep,
        session: Session = Depends(get_session)):

        updated_product= update_product(session, product_id, product_data)

        if updated_product is None:
            raise HTTPException(
                status_code=404,
                detail="Product not found")
        return updated_product

#delete product
@router.delete(
    "/{product_id}",
    status_code=200,
    summary="Delete a product",
)

def delete_product_route(
        product_id: int,
        _current_user: ManagerDep,
        session: Session = Depends(get_session)):

        deleted_product= delete_product(session, product_id)

        # checks if the product exists
        if deleted_product is None:
            raise HTTPException(
                status_code=404,
                detail="Product not found")
        return {'message': 'Product deleted'}
