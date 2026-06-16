import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.db.database import engine, SessionLocal, Base
from app.db.seed import seed_db

# Import all models so SQLAlchemy creates tables
from app.models import user, task, document, activity_log  # noqa: F401

from app.api.auth import router as auth_router
from app.api.tasks import router as tasks_router
from app.api.documents import router as documents_router
from app.api.users import router as users_router
from app.api.search_analytics import search_router, analytics_router

# ─── Create tables ───────────────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

# ─── Seed default data ───────────────────────────────────────────────────────
with SessionLocal() as db:
    seed_db(db)

# ─── App ─────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="AI Task & Knowledge Management",
    version="1.0.0",
    description="Full-stack system with JWT auth, RBAC, semantic search, and task management",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# ─── Routes ──────────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(tasks_router)
app.include_router(documents_router)
app.include_router(users_router)
app.include_router(search_router)
app.include_router(analytics_router)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "AI Task & Knowledge Management API"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
