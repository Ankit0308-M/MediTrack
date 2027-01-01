# MediTrack — Healthcare Equipment Maintenance Platform

MediTrack is a full-stack portfolio project that demonstrates a workflow for registering healthcare equipment, raising service requests, tracking maintenance status, and viewing operational metrics.

> **Important:** This is a learning/demo application using synthetic data. It is not a medical device, does not store patient information, and must not be used for clinical decisions or real hospital operations.

## Tech stack
- **Frontend:** React, JavaScript, Vite, responsive CSS
- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy
- **Database:** PostgreSQL (Docker) or SQLite (local quick start)
- **Engineering:** REST APIs, validation, error handling, pytest, Docker, Git

## Features
- Equipment inventory with unique asset tags
- Service ticket creation and priority levels
- Ticket lifecycle: Open → Assigned → In Progress → Resolved
- Dashboard metrics for inventory and unresolved/critical tickets
- Search equipment by name or asset tag
- REST API documentation through Swagger UI
- Database constraints and input validation
- Automated API tests

## Architecture
```text
React + Vite (localhost:5173)
        |
        | HTTP / JSON REST
        v
FastAPI (localhost:8000)
        |
        | SQLAlchemy ORM
        v
PostgreSQL (Docker) / SQLite (local)
```

## Run locally (quick start with SQLite)

### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://localhost:8000  
Interactive API docs: http://localhost:8000/docs

SQLite database is created automatically as `backend/meditrack.db`.

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Run with PostgreSQL and Docker
From the repository root:
```bash
docker compose up --build
```
Frontend: http://localhost:5173  
Backend docs: http://localhost:8000/docs  
PostgreSQL: localhost:5432 (database `meditrack`, user/password `postgres` for local demo only).

## Run tests
From `backend/` with the virtual environment active:
```bash
pytest -q
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET/POST | `/api/equipment` | List / register equipment |
| GET/DELETE | `/api/equipment/{id}` | Retrieve / delete equipment |
| GET/POST | `/api/tickets` | List / create service tickets |
| PATCH | `/api/tickets/{id}` | Update ticket status, priority, or assignee |
| GET | `/api/dashboard` | Dashboard metrics |

## Example API request
```bash
curl -X POST http://localhost:8000/api/equipment \
  -H "Content-Type: application/json" \
  -d '{"asset_tag":"MON-1001","name":"Patient Monitor","category":"Monitoring","location":"Ward A","manufacturer":"Demo","status":"Operational"}'
```

## Suggested next engineering milestones
These are intentionally listed as future work, not claimed as implemented:
1. Add JWT authentication with role-based access control (technician, requester, admin).
2. Add database migrations with Alembic.
3. Add audit history for every ticket state transition.
4. Add scheduled preventive-maintenance reminders and a Power Automate webhook integration.
5. Add CI with GitHub Actions (lint, tests, build).
6. Add pagination, structured logging, and monitoring.
7. Add integration tests against a temporary PostgreSQL database.

## GitHub publishing
Create a public repository named `MediTrack`, then:
```bash
git init
git add .
git commit -m "Build MediTrack healthcare equipment maintenance platform"
git branch -M main
git remote add origin https://github.com/Archi24/MediTrack.git
git push -u origin main
```
Replace the remote URL if you choose a different repository name.

## Resume entry (use after you have run, tested, and understood the project)
**MediTrack | Full-Stack Healthcare Equipment Maintenance Platform**  
React, JavaScript, Python, FastAPI, PostgreSQL, SQLAlchemy, REST APIs, Docker

- Developed a full-stack equipment maintenance platform with a React dashboard and FastAPI REST services.
- Designed relational data models for equipment and service tickets using SQLAlchemy, with PostgreSQL support.
- Implemented equipment inventory, ticket creation, priority management, workflow status updates, and operational dashboard metrics.
- Added API validation, error handling, automated tests, and Docker-based local deployment.

Only list features and technologies you have personally run and can explain in an interview.
