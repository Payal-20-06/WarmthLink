from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.session import Base, engine
from app.models import models  # register SQLAlchemy models
from app.api.routes import auth, resources, notifications, uploads

app = FastAPI(title=settings.app_name, version="1.0.0", description="Winter Relief Resource Coordination Platform API")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(resources.router, prefix=settings.api_prefix)
app.include_router(notifications.router, prefix=settings.api_prefix)
app.include_router(uploads.router, prefix=settings.api_prefix)
@app.on_event("startup")
def startup():
    # Convenient for local development. Use Alembic migrations in production.
    Base.metadata.create_all(bind=engine)
@app.get("/health", tags=["Health"])
def health(): return {"success": True, "message": "WarmthLink API is running"}
