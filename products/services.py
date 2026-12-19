# Author: Chandler Harris
# Date: 10/18/2026
# File: services.py
# Description: Contains the functions used to retrieve product records from the database.

from sqlmodel import Session, select
from sqlalchemy import and_, asc, desc, func, or_
from .models import Product
from .schemas import ProductUpdate, ProductCreate


# Retrieve products with pagination, sorting, and search
def get_all_products(session: Session, limit: int = 10, offset: int = 0,
                     sort: str = "product_id", q: str = "", logic: str = "or"):

    statement = select(Product)
    terms = q.split()
    if terms:
        term_filters = [
            or_(
                Product.product_name.ilike(f"%{term}%"),
                Product.brand.ilike(f"%{term}%"),
                Product.category.ilike(f"%{term}%"),
            )
            for term in terms
        ]
        statement = statement.where(
            and_(*term_filters) if logic == "and" else or_(*term_filters)
        )

    #NEW: Count the matching products
    count_statement = select(func.count()).select_from(statement.subquery())
    total = session.exec(count_statement).one()

    #NEW: Choose which field to sort by
    sort_options = {
        "product_id": Product.product_id,
        "product_name": Product.product_name,
        "brand": Product.brand,
        "price": Product.price,
        "category": Product.category
    }

    if sort.startswith("-"):
        sort_field = sort[1:]
        descending = True
    else:
        sort_field = sort
        descending = False

    if sort_field not in sort_options:
        sort_field = "product_id"

    # Apply sorting, pagination, and limit
    if descending:
        statement = statement.order_by(desc(sort_options[sort_field]))
    else:
        statement = statement.order_by(asc(sort_options[sort_field]))

    statement = statement.offset(offset).limit(limit)

    products = session.exec(statement).all()

    #NEW: Return products and pagination information
    return {
        "items": products,
        "total": total,
        "limit": limit,
        "offset": offset
    }


#get product by id
def get_product_by_id(session: Session, product_id: int):
    product = session.get(Product, product_id)
    return product

#create the products
def create_product(session: Session, product_data: ProductCreate):
    product = Product(**product_data.model_dump())
    session.add(product)
    session.commit()
    session.refresh(product)
    return product

#updates an existing product using its product id
def update_product(session: Session, product_id: int, product_data: ProductUpdate):
    product = session.get(Product, product_id)

    #checks if the product exists
    if product is None:
        return None

    product_data_dict = product_data.model_dump(exclude_unset=True)

    for key, value in product_data_dict.items():
        setattr(product, key, value)

    session.add(product)
    session.commit()
    session.refresh(product)
    return product

#removes an existing product from the database
def delete_product(session: Session, product_id: int):
    product = session.get(Product, product_id)

    if product is None:
        return None

    #delete the product from the database session
    session.delete(product)

    #save the deletion to the database
    session.commit()
    return product
