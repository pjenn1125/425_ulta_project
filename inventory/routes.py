# Author: Chandler Harris
# Date: 10/20/2026
# File: routes.py
# Description: Defines the inventory API endpoints for retrieving inventory records and product inventory.
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session

from api.dependencies import EmployeeDep, AdminDep, get_current_user
from database import get_session

from .schemas import InventoryRead, InventoryCreate, InventoryUpdate

from .services import (
    get_all_inventory,
    get_inventory_by_id,
    create_inventory,
    update_inventory,
    delete_inventory,
)


router = APIRouter(
    prefix="/inventory",
    tags=["Inventory"],
    dependencies=[Depends(get_current_user)],
)


# Get all inventory
@router.get("/", response_model=List[InventoryRead])
def read_inventory(
    _current_user: EmployeeDep,
    session: Session = Depends(get_session)
):
    return get_all_inventory(session)


# Get inventory by ID
@router.get("/{inventory_id}", response_model=InventoryRead)
def read_inventory_record(
    inventory_id: int,
    _current_user: EmployeeDep,
    session: Session = Depends(get_session)
):
    inventory = get_inventory_by_id(session, inventory_id)

    if inventory is None:
        raise HTTPException(
            status_code=404,
            detail="Inventory record not found"
        )

    return inventory


# Create inventory (Admin only)
@router.post("/", response_model=InventoryRead, status_code=status.HTTP_201_CREATED)
def add_inventory(
    inventory_data: InventoryCreate,
    _current_user: AdminDep,
    session: Session = Depends(get_session)
):
    return create_inventory(session, inventory_data)


# Update inventory (Admin only)
@router.put("/{inventory_id}", response_model=InventoryRead)
def edit_inventory(
    inventory_id: int,
    inventory_data: InventoryUpdate,
    _current_user: AdminDep,
    session: Session = Depends(get_session)
):
    if inventory_data.inventory_id != inventory_id:
        raise HTTPException(
            status_code=400,
            detail="Inventory ID does not match"
        )

    inventory = update_inventory(session, inventory_id, inventory_data)

    if inventory is None:
        raise HTTPException(
            status_code=404,
            detail="Inventory record not found"
        )

    return inventory


# Delete inventory (Admin only)
@router.delete("/{inventory_id}")
def remove_inventory(
    inventory_id: int,
    _current_user: AdminDep,
    session: Session = Depends(get_session)
):
    inventory = delete_inventory(session, inventory_id)

    if inventory is None:
        raise HTTPException(
            status_code=404,
            detail="Inventory record not found"
        )

    return {"message": "Inventory record deleted successfully"}
