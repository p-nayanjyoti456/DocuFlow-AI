from fastapi import FastAPI

from app.api.routes import health, documents
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import dashboard
from app.api.routes import auth

app = FastAPI(
    title="DocuFlow AI",
    description="Intelligent Document Processing Platform",
    version="1.0.0"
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

app.include_router(health.router)
app.include_router(documents.router)
app.include_router(health.router)
app.include_router(documents.router)
app.include_router(dashboard.router)
app.include_router(auth.router)

@app.get("/")
def home():
    return {
        "message": "Welcome to DocuFlow AI",
        "status": "Running"
    }