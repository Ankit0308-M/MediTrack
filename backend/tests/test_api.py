from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)

def test_health():
    assert client.get("/health").json() == {"status": "healthy"}

def test_equipment_and_ticket_flow():
    asset = {"asset_tag":"TEST-001","name":"Demo Monitor","category":"Patient Monitor",
             "location":"Ward A","manufacturer":"Demo","status":"Operational"}
    r = client.post("/api/equipment", json=asset)
    assert r.status_code == 201
    equipment_id = r.json()["id"]
    ticket = {"title":"Screen flickering","description":"Intermittent display issue",
              "priority":"High","reported_by":"Demo User","equipment_id":equipment_id}
    r = client.post("/api/tickets", json=ticket)
    assert r.status_code == 201
    ticket_id = r.json()["id"]
    r = client.patch(f"/api/tickets/{ticket_id}", json={"status":"In Progress"})
    assert r.status_code == 200
    assert r.json()["status"] == "In Progress"
