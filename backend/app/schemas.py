from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class EquipmentCreate(BaseModel):
    asset_tag: str = Field(min_length=2, max_length=40)
    name: str = Field(min_length=2, max_length=120)
    category: str
    location: str
    manufacturer: str = "Not specified"
    status: str = "Operational"
    last_maintenance: str | None = None

class EquipmentOut(EquipmentCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime

class TicketCreate(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    description: str = ""
    priority: str = "Medium"
    reported_by: str
    assigned_to: str | None = None
    equipment_id: int

class TicketUpdate(BaseModel):
    status: str | None = None
    priority: str | None = None
    assigned_to: str | None = None

class TicketOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    description: str
    priority: str
    status: str
    reported_by: str
    assigned_to: str | None
    equipment_id: int
    created_at: datetime
    updated_at: datetime
