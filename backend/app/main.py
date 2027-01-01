from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from .database import Base, engine, get_db
from . import models, schemas

Base.metadata.create_all(bind=engine)
app = FastAPI(title="MediTrack API", version="1.0.0",
              description="Healthcare equipment maintenance workflow API")
app.add_middleware(
    CORSMiddleware, allow_origins=["http://localhost:5173"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)

@app.get("/")
def root():
    return {"message": "MediTrack API is running", "docs": "/docs"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/api/equipment", response_model=schemas.EquipmentOut, status_code=201)
def create_equipment(payload: schemas.EquipmentCreate, db: Session = Depends(get_db)):
    if db.query(models.Equipment).filter_by(asset_tag=payload.asset_tag).first():
        raise HTTPException(409, "Asset tag already exists")
    item = models.Equipment(**payload.model_dump())
    db.add(item); db.commit(); db.refresh(item)
    return item

@app.get("/api/equipment", response_model=list[schemas.EquipmentOut])
def list_equipment(search: str | None = None, status: str | None = None,
                   db: Session = Depends(get_db)):
    query = db.query(models.Equipment)
    if search:
        term = f"%{search}%"
        query = query.filter(models.Equipment.name.ilike(term) |
                             models.Equipment.asset_tag.ilike(term))
    if status:
        query = query.filter(models.Equipment.status == status)
    return query.order_by(models.Equipment.id.desc()).all()

@app.get("/api/equipment/{equipment_id}", response_model=schemas.EquipmentOut)
def get_equipment(equipment_id: int, db: Session = Depends(get_db)):
    item = db.get(models.Equipment, equipment_id)
    if not item: raise HTTPException(404, "Equipment not found")
    return item

@app.delete("/api/equipment/{equipment_id}", status_code=204)
def delete_equipment(equipment_id: int, db: Session = Depends(get_db)):
    item = db.get(models.Equipment, equipment_id)
    if not item: raise HTTPException(404, "Equipment not found")
    db.delete(item); db.commit()

@app.post("/api/tickets", response_model=schemas.TicketOut, status_code=201)
def create_ticket(payload: schemas.TicketCreate, db: Session = Depends(get_db)):
    if not db.get(models.Equipment, payload.equipment_id):
        raise HTTPException(404, "Equipment not found")
    if payload.priority not in {"Low", "Medium", "High", "Critical"}:
        raise HTTPException(422, "Invalid priority")
    ticket = models.ServiceTicket(**payload.model_dump())
    db.add(ticket); db.commit(); db.refresh(ticket)
    return ticket

@app.get("/api/tickets", response_model=list[schemas.TicketOut])
def list_tickets(status: str | None = None, priority: str | None = None,
                 db: Session = Depends(get_db)):
    query = db.query(models.ServiceTicket)
    if status: query = query.filter(models.ServiceTicket.status == status)
    if priority: query = query.filter(models.ServiceTicket.priority == priority)
    return query.order_by(models.ServiceTicket.created_at.desc()).all()

@app.patch("/api/tickets/{ticket_id}", response_model=schemas.TicketOut)
def update_ticket(ticket_id: int, payload: schemas.TicketUpdate, db: Session = Depends(get_db)):
    ticket = db.get(models.ServiceTicket, ticket_id)
    if not ticket: raise HTTPException(404, "Ticket not found")
    changes = payload.model_dump(exclude_unset=True)
    allowed_status = {"Open", "Assigned", "In Progress", "Resolved"}
    if "status" in changes and changes["status"] not in allowed_status:
        raise HTTPException(422, "Invalid ticket status")
    if "priority" in changes and changes["priority"] not in {"Low", "Medium", "High", "Critical"}:
        raise HTTPException(422, "Invalid priority")
    for key, value in changes.items(): setattr(ticket, key, value)
    db.commit(); db.refresh(ticket)
    return ticket

@app.get("/api/dashboard")
def dashboard(db: Session = Depends(get_db)):
    equipment_total = db.query(func.count(models.Equipment.id)).scalar() or 0
    operational = db.query(func.count(models.Equipment.id)).filter_by(status="Operational").scalar() or 0
    open_tickets = db.query(func.count(models.ServiceTicket.id)).filter(
        models.ServiceTicket.status != "Resolved").scalar() or 0
    critical_tickets = db.query(func.count(models.ServiceTicket.id)).filter(
        models.ServiceTicket.priority == "Critical",
        models.ServiceTicket.status != "Resolved").scalar() or 0
    return {"equipment_total": equipment_total, "operational": operational,
            "open_tickets": open_tickets, "critical_tickets": critical_tickets}
