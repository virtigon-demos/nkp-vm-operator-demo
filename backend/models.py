from sqlalchemy import Column, Integer, String, DateTime, func
from database import Base


class InventoryItem(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    environment = Column(String(50))
    platform = Column(String(50))
    ip_address = Column(String(45))
    status = Column(String(30), default="Running")
    cpu = Column(Integer)
    memory_gb = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())