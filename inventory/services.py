# Author: Chandler Harris
# Date: 10/20/2026
# File: services.py
# Description: Contains the functions used to retrieve inventory records from the database.

from sqlmodel import Session, select
from .models import Inventory
from .schemas import InventoryCreate, InventoryUpdate


def get_all_inventory(session: Session):
    statement = select(Inventory)
    return session.exec(statement).all()


def get_inventory_by_id(session: Session, inventory_id: int):
    statement = select(Inventory).where(
        Inventory.inventory_id == inventory_id
    )
    return session.exec(statement).first()

# Create inventory
def create_inventory(session: Session, inventory_data: InventoryCreate):
    inventory = Inventory(**inventory_data.model_dump())

    session.add(inventory)
    session.commit()
    session.refresh(inventory)

    return inventory


# Update inventory
def update_inventory(session: Session, inventory_id: int, inventory_data: InventoryUpdate):
    inventory = get_inventory_by_id(session, inventory_id)

    if inventory is None:
        return None

    inventory.product_id = inventory_data.product_id
    inventory.quantity_in_stock = inventory_data.quantity_in_stock
    inventory.warehouse_location = inventory_data.warehouse_location

    session.add(inventory)
    session.commit()
    session.refresh(inventory)

    return inventory


# Delete inventory
def delete_inventory(session: Session, inventory_id: int):
    inventory = get_inventory_by_id(session, inventory_id)

    if inventory is None:
        return None

    session.delete(inventory)
    session.commit()

    return inventory