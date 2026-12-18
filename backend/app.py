
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base, get_db
from models import InventoryItem


app = FastAPI(
    title="Nutanix Infrastructure Inventory API",
    description="Infrastructure inventory management for the Nutanix VM Operator PoV",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic request and response schemas

class InventoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    environment: str
    platform: str
    ip_address: Optional[str] = None
    status: str = "Running"
    cpu: int = Field(gt=0)
    memory_gb: int = Field(gt=0)


class InventoryUpdate(BaseModel):
    name: Optional[str] = None
    environment: Optional[str] = None
    platform: Optional[str] = None
    ip_address: Optional[str] = None
    status: Optional[str] = None
    cpu: Optional[int] = Field(default=None, gt=0)
    memory_gb: Optional[int] = Field(default=None, gt=0)


class InventoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    environment: str
    platform: str
    ip_address: Optional[str]
    status: str
    cpu: int
    memory_gb: int


@app.get("/")
def root():
    return {
        "application": "Nutanix Infrastructure Inventory",
        "status": "running",
        "version": "0.2.0",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "inventory-api",
    }


@app.get("/db-health")
def db_health():
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("SELECT current_user, current_database()")
            ).mappings().one()

            return {
                "status": "connected",
                "database": result["current_database"],
                "user": result["current_user"],
            }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Unable to connect to PostgreSQL",
        )


# CREATE inventory record

@app.post("/inventory", response_model=InventoryResponse, status_code=201)
def create_inventory(
    item: InventoryCreate,
    db: Session = Depends(get_db),
):
    existing = db.query(InventoryItem).filter(
        InventoryItem.name == item.name
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="An inventory item with this name already exists",
        )

    new_item = InventoryItem(**item.model_dump())

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return new_item


# READ all inventory records

@app.get("/inventory", response_model=list[InventoryResponse])
def get_inventory(db: Session = Depends(get_db)):
    return db.query(InventoryItem).order_by(
        InventoryItem.id
    ).all()


# READ individual inventory record

@app.get("/inventory/{item_id}", response_model=InventoryResponse)
def get_inventory_item(
    item_id: int,
    db: Session = Depends(get_db),
):
    item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    return item


# UPDATE inventory record

@app.put("/inventory/{item_id}", response_model=InventoryResponse)
def update_inventory(
    item_id: int,
    updates: InventoryUpdate,
    db: Session = Depends(get_db),
):
    item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    changes = updates.model_dump(exclude_unset=True)

    if "name" in changes:
        duplicate = db.query(InventoryItem).filter(
            InventoryItem.name == changes["name"],
            InventoryItem.id != item_id,
        ).first()

        if duplicate:
            raise HTTPException(
                status_code=409,
                detail="An inventory item with this name already exists",
            )

    for key, value in changes.items():
        setattr(item, key, value)

    db.commit()
    db.refresh(item)

    return item


# DELETE inventory record

@app.delete("/inventory/{item_id}")
def delete_inventory(
    item_id: int,
    db: Session = Depends(get_db),
):
    item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(item)
    db.commit()

    return {"message": "Inventory item deleted", "id": item_id}
