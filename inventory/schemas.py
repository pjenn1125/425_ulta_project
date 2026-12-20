# Author: Chandler Harris
# Date: 10/20/2026
# File: schemas.py
# Description: Defines the inventory data schemas used to validate and return API responses.
from sqlmodel import SQLModel, Field


class InventoryCreate(SQLModel):
    product_id: int
    quantity_in_stock: int = Field(ge=0)
    warehouse_location: str = Field(min_length=2, max_length=100)


class InventoryUpdate(SQLModel):
    inventory_id: int
    product_id: int
    quantity_in_stock: int = Field(ge=0)
    warehouse_location: str = Field(min_length=2, max_length=100)


class InventoryRead(SQLModel):
    inventory_id: int
    product_id: int
    quantity_in_stock: int
    warehouse_location: str
    product_name: str
    brand: str

